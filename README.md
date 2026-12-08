# Headroom

校园设备借用中台。左侧看全部设备，中间看一台设备的全部事实，右侧看这批资源的余量。

> 参赛作品 · 信息技术学院「数智赋能，资源互通」前端交互页面设计大赛
> 项目名为工作名，交付前可替换。

![Headroom 工作台：选中 Meta Quest 3 后，详情面板切换、看板收窄到 VR 头显](docs/assets/hero.png)

没选中设备时，主界面是一片等距墨点星域，按时段跟你打招呼；点任意位置会荡开一圈涟漪。

![空状态：等距星域与时段问候](docs/assets/empty-state.png)

## 项目简介

院系的相机、投影、实验仪器散在各处，谁有、谁在用、什么时候还，全靠群里问。Headroom 把这件事收进一个界面：一台设备现在能不能借，3 秒内能回答。

纯前端，数据用 Mock + `localStorage`，无后端依赖，解压即可运行。

## 技术栈

| 层 | 选型 | 说明 |
|---|---|---|
| 框架 | React 19.3 + TypeScript 5.9 | 函数组件 + hooks，`strict` 全开 |
| 构建 | Vite 8.4 | `base: './'`，产物可直接双击打开 |
| 样式 | Tailwind CSS 4.3 + CSS 变量 | token 落在 `@theme` 变量上，与 `DESIGN.md` 一一对应 |
| 字体 | Inter + Cormorant Garamond | `@fontsource` 自托管，无外链 CDN |
| 图标 | Lucide | 16px / 1.75 描边，无 emoji |
| 图表 | 自研 SVG | 避开通用图表库的默认外观 |
| 空状态星域 | Canvas 2D | 点击才逐帧绘制涟漪，空闲不重绘，见 `src/components/Constellation.tsx` |
| 弹簧动效 | 自研 | 解析解采样成 CSS `linear()`，见 `src/lib/spring.ts` |
| 测试 | Vitest 5.1 | 8 个测试文件、71 条用例 |

不引入组件库与动画库。交互组件、下拉、分屏把手与弹簧曲线全部自研。

## 目录结构

```
.
├── README.md              本文件
├── DESIGN.md              视觉系统：token、组件规格、禁止项
├── GLOSSARY.md            项目术语表
├── docs/
│   ├── README.md          文档索引（从这里进入）
│   ├── PRD.md             产品需求、数据模型、验收标准
│   ├── TODO.md            当前能力 / 待开发 / 已知问题
│   ├── DELIVERY.md        交付清单、视频脚本、风险
│   ├── architecture/
│   │   └── MAP.md         代码地图：每个文件有什么、谁调它
│   └── assets/            文档配图
├── .claude/
│   ├── AGENTS.md          设计规则 + Loop Engineering
│   └── CLAUDE.md          命令、目录、代码规范
├── public/
│   └── favicon.png
├── scripts/
│   └── check-design-tokens.mjs   颜色纪律门禁
└── src/
    ├── App.tsx            三区布局、响应式、顶栏、移动端抽屉
    ├── main.tsx           入口
    ├── data/              types.ts（类型与中文标签）、seed.ts（种子数据）
    ├── store/             deviceStore、repository、selectors、selection、storage
    ├── lib/               clock（共享时钟）、format（格式化）、greeting（时段问候）
    ├── components/        通用组件 + Constellation 星域 + SheetHandle 抽屉抓手
    ├── features/
    │   ├── device-list/   模块 1：列表、筛选、拖拽
    │   ├── device-detail/ 模块 2：详情、表单、校验
    │   └── dashboard/     模块 3：状态分布、分类占用、趋势、逾期
    └── styles/            tokens.css、global.css
```

逐文件的职责与调用关系见 [`docs/architecture/MAP.md`](docs/architecture/MAP.md)。

## 如何运行

```bash
npm install
npm run dev        # 默认 http://localhost:5173，端口被占用时以终端打印为准
```

构建与预览：

```bash
npm run build      # 先 tsc --noEmit，再产出 dist/
npm run preview    # 本地预览构建结果
```

质量门禁（提交前必须全绿）：

```bash
npm run gate       # typecheck → lint → 颜色纪律 → test → build
```

单项：

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run test       # vitest run
```

### 评审直接查看

不装依赖也可以：解压后双击 `dist/index.html` 即可使用全部功能。数据存在浏览器 `localStorage`，换浏览器或清缓存会回到种子数据。

## 功能

- **设备列表**：28 台设备，类别多选 / 状态单选 / 关键词搜索 / 四种排序 + 手动顺序
- **详情面板**：完整字段、借用时间线、状态变更、编辑、删除、新建
- **统计看板**：状态分布、分类占用、7 日借出趋势、逾期清单
- **跨模块联动**：选中设备 → 列表选中态 + 详情切换 + 看板聚焦该类别；看板逾期条目可反向选中设备
- **两种拖拽**：按住设备行超过 8px，拖到主界面释放即选中；拖到侧栏行间则重排顺序（首尾都能落）
- **分屏调节**：两侧栏可拖宽，Esc 回正、双击复位、方向键微调
- **完整状态**：骨架屏加载、教学式空状态、成功与失败 Toast、内联校验
- **响应式**：≥1280 三栏 / 1024–1279 两栏 + 看板抽屉 / <1024 单列，详情为底部抽屉

## 交互细节

几个不那么显眼但影响手感的地方：

- **再点一次取消**：点已选中的设备会取消选中，主界面回到空状态
- **按住翘起**：按住设备行时左侧抬起（以右边为支点旋转 1.6°），松手复位
- **抽屉抓手**：移动端详情与看板可下滑关闭。判定看「投影位置」（位移 + 速度 × 180ms），
  所以快速轻扫 40px 会关、慢慢拖 120px 反而不关——与 iOS 一致
- **拖拽无过渡**：抽屉、分屏把手、列表重排的拖拽过程一律关掉 `transition`，
  面板与指针同一帧；松手才交给弹簧曲线
- **星域涟漪**：空状态点任意位置，三道同心圆从落点扩散，扫过的点提亮到看得见

## 数据说明

全部数据为 Mock，写在 `src/data/seed.ts`，首次访问写入 `localStorage`。日期以相对今天的天数偏移生成，任何时候打开都像刚刚发生过。

顶栏有「重置演示数据」，用于演示前恢复初始状态。

| 存储键 | 内容 | 写入方 |
|---|---|---|
| `devices:v1` | 设备与借用记录全量 | `src/store/repository.ts` |
| `headroom:pane-widths` | 两侧栏宽度 | `src/App.tsx` |
| `headroom:sort-mode` | 当前排序模式（含手动顺序） | `src/features/device-list/DeviceList.tsx` |
| `headroom:entrance-played`（session） | 入场动画是否已播 | `src/App.tsx` |

**逾期是派生值**，不落库：由未归还记录的 `dueAt` 与当前时刻算出，避免状态跨天时静默失真。见 `src/store/selectors.ts` 的 `deriveViewState`。

**写操作是乐观提交**：状态切换、编辑、重排都先落界面再写盘，失败才回滚。所以点状态按钮没有等待感。

## 设计

视觉系统见 [`DESIGN.md`](DESIGN.md)：暖奶油画布 `#faf9f5`、珊瑚强调 `#cc785c`、深色看板栏 `#181715`。衬线只用于页面级标题，UI 标签与数据一律无衬线 + `tabular-nums`。

圆角用 `corner-shape: squircle` 实现连续曲率，不支持的浏览器自动退回普通圆弧。正文与说明文字在全部五种背景上的对比度均 ≥4.5:1（矩阵见 `DESIGN.md` §2.5）。

## 已知边界

- 无后端、无登录、无权限，单用户单浏览器
- 不做借用审批流，状态由管理员直接改
- 不做虚拟列表，28 条数据量下不需要
- 仅保证 Chrome / Edge 最新版：`corner-shape` 与 `linear()` 在其他浏览器上静默降级
- 演示视频与报名表由作者另行提交

## 文档导航

| 想看什么 | 去哪里 |
|---|---|
| 全部文档的入口与阅读顺序 | [`docs/README.md`](docs/README.md) |
| 需求、数据模型、验收标准 | [`docs/PRD.md`](docs/PRD.md) |
| 当前能做什么、还差什么 | [`docs/TODO.md`](docs/TODO.md) |
| 交付清单与演示脚本 | [`docs/DELIVERY.md`](docs/DELIVERY.md) |
| 某个文件是干什么的 | [`docs/architecture/MAP.md`](docs/architecture/MAP.md) |
| 颜色、字体、组件规格 | [`DESIGN.md`](DESIGN.md) |
| 名词对应哪个类型 | [`GLOSSARY.md`](GLOSSARY.md) |
| AI 协作与开发流程 | [`.claude/AGENTS.md`](.claude/AGENTS.md) |
| 命令与代码规范 | [`.claude/CLAUDE.md`](.claude/CLAUDE.md) |

## 许可

参赛作品，作者保留署名权。主办方拥有线上线下展览、宣传、公益使用权限。
