# Headroom — CLAUDE.md

> 本文件负责「构建命令 + 目录结构 + 代码规范」。设计规则与工作流纪律见 `.claude/AGENTS.md`。

---

## 1. 项目速览

校园设备借用中台。纯前端，React 19 + TypeScript + Vite + Tailwind v4。数据为 Mock，持久化在 `localStorage`，无后端。

**赛题**：信息技术学院「数智赋能，资源互通」前端交互页面设计大赛。硬性要求为三模块 + 跨模块联动 + 完整交互状态 + 响应式 + CRUD + 筛选排序。

---

## 2. 命令

```bash
npm install          # 安装依赖
npm run dev          # 开发服务器，默认 5173，被占用时以终端打印为准
npm run build        # 先 tsc --noEmit，再产出 dist/
npm run preview      # 预览构建结果
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run test         # vitest run
```

### 质量门禁

提交前必须全绿，缺一不可：

```bash
npm run gate       # typecheck → lint → 颜色纪律 → test → build
```

颜色纪律由 `scripts/check-design-tokens.mjs` 执行：源码里的十六进制必须来自 `DESIGN.md` 已登记的值。
任一环节失败即停止，不得跳过。详见 `.claude/AGENTS.md` §3.2。

---

## 3. 目录结构

```
.
├── README.md                    项目简介与运行说明
├── DESIGN.md                    视觉系统（token 与组件规格）
├── GLOSSARY.md                  术语 → 类型/字段
├── docs/
│   ├── README.md                文档入口与阅读链路（从这里进）
│   ├── PRD.md                   需求、数据模型、验收标准、范围外
│   ├── TODO.md                  当前能力、待办、已知问题
│   ├── DELIVERY.md              交付清单、视频脚本、风险
│   ├── architecture/MAP.md      代码地图（找文件先看这里）
│   └── assets/                  文档配图（真实界面截图）
├── .claude/
│   ├── AGENTS.md                设计规则 + Loop Engineering
│   └── CLAUDE.md                本文件
├── scripts/check-design-tokens.mjs   颜色纪律门禁
└── src/
    ├── main.tsx                 入口
    ├── App.tsx                  三区布局壳、分屏把手、移动端抽屉
    ├── styles/                  tokens.css（@theme）、global.css（重置与工具类）
    ├── data/                    types.ts（类型与中文标签）、seed.ts（28 台 + 40 条）
    ├── lib/                     clock · format · greeting · reorder · spring
    ├── store/                   repository · deviceStore · selectors · selection · storage
    ├── components/              Button · Field · StatusBadge · Skeleton · EmptyState
    │                            Toast · ConfirmDialog · Constellation · SheetHandle
    │                            SplitHandle · Popover · MixedTitle · Icon
    └── features/
        ├── device-list/         模块 1：列表、筛选、双落点拖拽
        ├── device-detail/       模块 2：详情、表单、校验、表单态收敛
        └── dashboard/           模块 3：状态分布、分类占用、趋势、逾期
```

> 逐文件的职责与调用关系不在这里重复，见 [`docs/architecture/MAP.md`](../docs/architecture/MAP.md)。

---

## 4. 代码规范

### 4.1 TypeScript

- `strict: true`，禁用 `any`；确实需要时用 `unknown` + 类型守卫
- 类型定义集中在 `src/data/types.ts`，不散落在组件里
- 联合类型优于布尔标志位，如 `DeviceViewState` 而非 `isOverdue: boolean`

### 4.2 React

- 函数组件 + hooks，不用 class
- 组件文件名 PascalCase，工具函数 camelCase
- 一个组件一个文件；超过 150 行考虑拆分（`max-lines-per-function` 已设为 150 硬上限）
- 派生数据用 `useMemo`，不写进 `useState` 同步维护
- 副作用只在 `useEffect` 里，不写在渲染期
- **例外**：依赖 props 的派生状态收敛（如 `useDetailMode` 的四条规则）在渲染期同步收敛，
  不用 effect——effect 会多渲一帧，界面会闪
- 传给 `memo` 组件的事件回调**不能按行新建**，否则整列 memo 失效（实测状态切换从 5ms 涨到 60ms）

### 4.3 样式

- Tailwind 原子类为主，跨组件复用的组合抽成组件
- 颜色、间距、圆角、字号**只用 `DESIGN.md` 的 token**，禁止裸写十六进制（`scripts/check-design-tokens.mjs` 会拦）
- 字号用语义类 `text-copy` / `text-label` / `text-caption` / `text-micro`，不写 `text-[13px]`
- 复杂动效用 CSS 变量 + `@keyframes`，交互状态过渡用 Tailwind `transition-*`
- 拖拽期间必须关掉 `transition`（见 `DESIGN.md` §6.1）
- 不使用 `!important`

### 4.4 状态管理

- 单一数据源在 `store/deviceStore.tsx`，用 `useReducer`，不引 Redux
- 选中设备 ID 与设备列表同源，避免两份状态
- 逾期状态是**派生值**，由 `selectors.ts` 从借用记录算出，不落库
- 写操作走**乐观提交**：先落界面再写盘，失败回滚。不要给写操作加人为延迟

### 4.5 命名

| 类型 | 约定 | 示例 |
|---|---|---|
| 组件 | PascalCase | `DeviceListItem` |
| hooks | `use` 前缀 | `useDeviceFilters` |
| 类型/接口 | PascalCase | `BorrowRecord` |
| 常量 | SCREAMING_SNAKE | `MOCK_LATENCY_RANGE` |
| CSS 变量 | kebab-case | `--color-canvas` |
| 文件 | 组件 PascalCase，其余 camelCase | `Toast.tsx` / `selectors.ts` |

### 4.6 注释

中文，简洁，只解释「为什么」不解释「是什么」。禁止叙述性注释。

### 4.7 提交

`type(scope): message`，如 `feat(device-list): add category filter`。type 用 `feat` / `fix` / `refactor` / `style` / `docs` / `chore`。

---

## 5. 硬性规则

- 不提交密钥、Token、`.env`
- 不删除测试
- 不引入组件库（Ant Design / shadcn / MUI 等）
- 不做 `docs/PRD.md` §13 列出的范围外功能
- 不修改已裁定的视觉 token，除非同步更新 `DESIGN.md`、重算对比度矩阵并说明理由
- 打包时排除 `node_modules`、`dist`、`.claude/skills/`

---

## 6. 文档索引

**文档入口是 [`docs/README.md`](../docs/README.md)，那里有完整索引与阅读链路。** 本表只列最常用的几份：

| 文档 | 内容 |
|---|---|
| [`docs/README.md`](../docs/README.md) | 文档入口 · 索引 · 阅读链路 · 维护规则 |
| [`.claude/AGENTS.md`](AGENTS.md) | 设计规则 · Loop Engineering 工作流 |
| [`docs/PRD.md`](../docs/PRD.md) | 需求 · 数据模型 · 验收标准 · 范围外 |
| [`docs/TODO.md`](../docs/TODO.md) | 当前能力 · 待办 · 已知问题 |
| [`DESIGN.md`](../DESIGN.md) | 视觉 token · 组件规格 · 禁止项 |
| [`docs/architecture/MAP.md`](../docs/architecture/MAP.md) | 代码地图：每个文件有什么、谁调它 |

**阅读顺序**：`docs/README.md` §2 有完整链路。找文件看 `MAP.md`，不要重新扫目录。
