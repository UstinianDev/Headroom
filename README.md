# Headroom

校园设备借用中台。左侧看全部设备，中间看一台设备的全部事实，右侧看这批资源的余量。

> 参赛作品 · 信息技术学院「数智赋能，资源互通」前端交互页面设计大赛
> 项目名为工作名，交付前可替换。

![Headroom 工作台：选中 Meta Quest 3 后，详情面板切换、看板收窄到 VR 头显](docs/assets/hero.png)

没选中设备时，主界面是一条对角星带，按时段跟你打招呼。

![空状态：对角星带与时段问候](docs/assets/empty-state.png)

## 项目简介

院系的相机、投影、实验仪器散在各处，谁有、谁在用、什么时候还，全靠群里问。Headroom 把这件事收进一个界面：一台设备现在能不能借，3 秒内能回答。

纯前端，数据用 Mock + `localStorage`，无后端依赖，解压即可运行。

## 技术栈

| 层 | 选型 | 理由 |
|---|---|---|
| 框架 | React 19 + TypeScript | 动效生态最厚，组件可全自研 |
| 构建 | Vite 7 | 产出纯静态包，评审可直接打开 |
| 样式 | Tailwind CSS v4 + CSS 变量 | token 落在 CSS 变量上，与 `DESIGN.md` 一一对应 |
| 动效 | Motion | 唯一授权时刻 + 状态过渡 |
| 图表 | 自研 SVG | 避开通用图表库的默认外观 |
| 表格 | 自研 | 28 条数据不需要 TanStack Table |
| 图标 | Lucide | 统一描边，无 emoji |

不引入任何组件库。全部交互组件自研，以保证七态完备且外观不落默认样式。

## 目录结构

```
.
├── README.md              本文件
├── DESIGN.md              项目视觉系统（token 与组件规格）
├── docs/
│   ├── PRD.md             产品需求文档
│   └── TODO.md            进度与验收清单
├── .claude/
│   ├── AGENTS.md          AI 协作规则（含设计规则与 Loop Engineering）
│   └── CLAUDE.md          命令、目录、代码规范
├── src/
│   ├── data/              种子数据与类型
│   ├── store/             状态管理与 Mock 仓储
│   ├── components/        通用组件（按钮、输入、Toast、抽屉…）
│   └── features/
│       ├── device-list/   模块 1
│       ├── device-detail/ 模块 2
│       └── dashboard/     模块 3
└── package.json
```

## 如何运行

```bash
npm install
npm run dev        # http://localhost:5173
```

构建与预览：

```bash
npm run build      # 产出 dist/
npm run preview    # 本地预览构建结果
```

质量门禁（提交前必须全绿）：

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run build      # 构建必须通过
```

### 评审直接查看

不装依赖也可以：解压后打开 `dist/index.html` 即可使用全部功能。数据存在浏览器 `localStorage`，换浏览器或清缓存会回到种子数据。

## 功能

- **设备列表**：28 台设备，按类别/状态筛选、关键词搜索、四种排序
- **详情面板**：完整字段、借用时间线、状态变更、编辑、删除、新建
- **统计看板**：状态分布、分类占用、7 日借出趋势、逾期清单
- **跨模块联动**：选中设备 → 列表高亮 + 详情切换 + 看板聚焦该类别
- **完整状态**：骨架屏加载、三类空状态教学、成功与失败反馈
- **响应式**：1280 / 1024 / 768 三档结构性塌缩，移动端底部抽屉

## 数据说明

全部数据为 Mock，写在 `src/data/seed.ts`，首次访问写入 `localStorage`（键名 `headroom:devices:v1`）。日期以相对今天的天数偏移生成，任何时候打开都像刚刚发生过。

顶栏溢出菜单里有「重置演示数据」，用于演示前恢复初始状态。

## 设计

视觉系统见 [`DESIGN.md`](DESIGN.md)：暖奶油画布 `#faf9f5`、珊瑚强调 `#cc785c`、深色看板栏 `#181715`。衬线只用于页面级标题，UI 标签与数据一律无衬线 + `tabular-nums`。

## 已知边界

- 无后端、无登录、无权限，单用户单浏览器
- 不做借用审批流，状态由管理员直接改
- 不做虚拟列表，28 条数据量下不需要
- 仅保证 Chrome / Edge 最新版

## 许可

参赛作品，作者保留署名权。主办方拥有线上线下展览、宣传、公益使用权限。
