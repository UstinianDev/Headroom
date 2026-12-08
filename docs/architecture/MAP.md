# MAP — 代码地图

每行：`路径 | 这里有什么 | 谁调它`。只写真实路径，禁止抽象词。

## 入口与布局

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `index.html` | 页面骨架，挂载 `#root` | 浏览器 |
| `src/vite-env.d.ts` | Vite 环境类型声明 | TypeScript |
| `src/main.tsx` | 入口，挂载字体与 `global.css` | `index.html` |
| `src/App.tsx` | `ToastProvider` + `DevicesProvider` + `Workspace`；三区布局；`SplitHandle` 两侧挂载；`DetailPane` 与 `MobileDashboard` 抽屉；顶栏；分栏宽度持久化 | `src/main.tsx` |
| `src/lib/clock.ts` | `useNow`：全应用共用的当前时刻，30s 走一格 | 列表 / 详情 / 看板 |
| `src/lib/format.ts` | `formatDate` / `formatPrice` / `relativeDays` | 列表 / 详情 |
| `src/lib/greeting.ts` | `greetingSlot` / `greeting`：按时段生成空状态问候 | `DeviceDetail` |
| `src/lib/greeting.test.ts` | 时段边界的行为契约（6 条） | `npm test` |
| `src/lib/reorder.ts` | `moveItem` / `applyVisibleOrder` / `sameOrder`：拖拽重排的下标语义 | `deviceStore`、`DeviceList` |
| `src/lib/reorder.test.ts` | 重排缝隙与可见顺序回写的行为契约（9 条） | `npm test` |
| `src/lib/spring.ts` | `springEasing` / `projectOffset` / `normalizeVelocity`：弹簧解析解 → CSS `linear()` | `SheetHandle`、测试 |
| `src/lib/spring.test.ts` | 弹簧终点、过冲、投影判定的行为契约（10 条） | `npm test` |

## 数据

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `src/data/types.ts` | `Device` / `BorrowRecord` / `DeviceCategory` / `DeviceStatus` / `DeviceViewState` / 中文标签 | 全项目 |
| `src/data/seed.ts` | `buildSeed(nowMs)`：28 台设备 + 40 条记录，日期按相对今天偏移 | `src/store/repository.ts` |
| `src/store/storage.ts` | 带 `headroom:` 前缀的 localStorage / sessionStorage 包装 + 隐私模式降级 | `App`、`DeviceList` |
| `src/store/repository.ts` | Mock 仓储：仅首次加载有 240–480ms 延迟，写操作同步落盘 | `src/store/deviceStore.tsx` |
| `src/store/deviceStore.tsx` | `DevicesProvider` + `useDevices`：CRUD、乐观提交、选中态、重排 | `App`、三个 feature |
| `src/store/selectors.ts` | `deriveViewState` / `toRows`（WeakMap 行缓存 + 30s 时间桶）/ `applyFilters` / `sortRows` / `stateBuckets` / `categoryBuckets` / `trend7d` | 三个 feature、测试 |
| `src/store/selectors.test.ts` | 派生与聚合的行为契约（14 条） | `npm test` |
| `src/store/selection.ts` | `nextSelection`：点同一台即取消选中的切换语义 | `deviceStore` |
| `src/store/selection.test.ts` | 选中切换的行为契约（5 条） | `npm test` |

## 通用组件

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `src/components/Button.tsx` | 四种变体 + loading，文字保留占位宽 | 全项目 |
| `src/components/Field.tsx` | `TextField` / `SelectField`，含 error / hint | 详情表单 |
| `src/components/StatusBadge.tsx` | 状态胶囊：圆点 + 中文标签 | 列表行、详情 |
| `src/components/Skeleton.tsx` | `Skeleton` / `SkeletonRow`，行高与真实内容一致 | 列表、详情、看板 |
| `src/components/EmptyState.tsx` | 教学式空状态，含动作按钮 | 列表、详情 |
| `src/components/Toast.tsx` | `ToastProvider` + `useToast`，180ms 进出，3s 消失 | 详情、顶栏 |
| `src/components/ConfirmDialog.tsx` | 原生 `<dialog>` 二次确认，Esc 触发 onCancel | 详情 |
| `src/components/Constellation.tsx` | 空状态星域：Canvas 等距墨点 + 点击涟漪 | `EmptyState` |
| `src/components/constellation.test.ts` | 深度方向与半径筛选的契约（7 条） | `npm test` |
| `src/components/SheetHandle.tsx` | 抽屉抓手：拖拽无过渡跟手，松手按投影位置判定；`onDark` 切浅色 | `App` 详情与看板抽屉 |
| `src/components/SplitHandle.tsx` | 分屏把手：12px 热区、绝对位移、rAF 写 CSS 变量；Esc/双击/方向键 | `App` 三栏 |
| `src/components/Popover.tsx` | 自研下拉：fixed 定位、上下自动翻转、微对比面板 | `DeviceFilters` |
| `src/components/MixedTitle.tsx` | 中西混排标题：拉丁段放大到 1.36em 与汉字等高 | 详情标题、确认框 |
| `src/components/Icon.tsx` | 图标规格常量（16px / 1.75 描边） | 全项目 |

## 功能模块

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `src/features/device-list/DeviceList.tsx` | 列表容器：骨架 / 空态 / 行渲染 / 键盘导航 / 插入线 / 底部计数 | `App` |
| `src/features/device-list/DeviceFilters.tsx` | 搜索、状态单选、类别多选、排序（`Popover`）、清除 | `DeviceList` |
| `src/features/device-list/DeviceRow.tsx` | 单行：圆点选中态、状态徽标、逾期天数、拖拽手势；`memo` 靠稳定的 `handler` 引用生效 | `DeviceList` |
| `src/features/device-list/useDragToDetail.ts` | 8px 阈值拖拽、指针捕获、双落点语义（详情 / 重排）、吞掉拖拽后补发的 click | `DeviceList` |
| `src/features/device-list/useRowGap.ts` | `useRowGap`：指针 → 插入缝隙与 `offsetTop`；`useEdgeAutoScroll`：边缘自动滚动 | `DeviceList` |
| `src/features/device-list/DragGhost.tsx` | 跟随指针的设备卡（portal），重排时描珊瑚边 | `DeviceList` |
| `src/features/device-detail/DeviceDetail.tsx` | `useDetailMode` 收敛四条表单态规则；视图/编辑/新建三态；CRUD 调用；确认框 | `App` |
| `src/features/device-detail/DeviceOverview.tsx` | 概览：头部、字段、状态切换、借用记录、新建入口 | `DeviceDetail` |
| `src/features/device-detail/DeviceForm.tsx` | 新建/编辑共用表单 | `DeviceDetail` |
| `src/features/device-detail/validateDraft.ts` | 编号唯一 / 名称非空 / 价格非负 | `DeviceForm`、测试 |
| `src/features/device-detail/validateDraft.test.ts` | 表单校验的行为契约（9 条） | `npm test` |
| `src/features/device-detail/draftDefaults.ts` | `initialDraft` / `filledOrDefault` | `DeviceForm` |
| `src/features/device-detail/editGuard.ts` | `shouldLeaveEdit` / `shouldLeaveCreate` / `shouldExitOnClose`：表单态收敛规则 | `DeviceDetail`、测试 |
| `src/features/device-detail/editGuard.test.ts` | 表单退出与关闭契约（10 条） | `npm test` |
| `src/features/device-detail/BorrowTimeline.tsx` | 借用时间线，区分借用中 / 已还 / 逾期 | `DeviceOverview` |
| `src/features/dashboard/Dashboard.tsx` | 看板容器，计算聚焦类别并下发 | `App` |
| `src/features/dashboard/FocusBar.tsx` | 「当前聚焦」+ 可借数计数动画 | `Dashboard` |
| `src/features/dashboard/StatusDistribution.tsx` | 状态分布计数与占比条 | `Dashboard` |
| `src/features/dashboard/CategoryBars.tsx` | 分类占用，聚焦时提亮、其余压暗 | `Dashboard` |
| `src/features/dashboard/TrendChart.tsx` | 自研 SVG 折线 + 面积渐变，数据源随聚焦切换 | `Dashboard` |
| `src/features/dashboard/OverdueList.tsx` | 逾期清单与逾期天数 | `Dashboard` |
| `src/features/dashboard/useCountUp.ts` | 数字 0→目标，仅首次播放 | `FocusBar` |

## 文档

| 路径 | 这里有什么 | 谁读它 |
|---|---|---|
| `README.md` | 定位、技术栈、命令、目录、数据说明 | 首次进入的人 / 评委 |
| `DESIGN.md` | 视觉 token、组件规格、对比度矩阵、禁止项 | 写 UI 前 |
| `GLOSSARY.md` | 领域 / 交互 / 工程三组术语 | 命名与沟通时 |
| `docs/README.md` | **文档入口**：索引、阅读链路、分层职责、维护规则 | 每次开工 |
| `docs/PRD.md` | 需求、数据模型、交互与状态规格、验收标准、范围外 | 判断该不该做 |
| `docs/TODO.md` | 当前能力、待办、已知问题 | 判断做完没有 |
| `docs/DELIVERY.md` | 交付清单、视频脚本、风险 | 交付前 |
| `.claude/CLAUDE.md` | 命令、目录、代码规范、硬性规则 | 动手写代码前 |
| `.claude/AGENTS.md` | 设计禁令、动效裁定、Loop Engineering 工作流 | 每次开工 |

## 样式与门禁

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `src/styles/tokens.css` | `@theme`：DESIGN.md token → Tailwind 变量 | `global.css` |
| `src/styles/global.css` | 重置、画布渐变、选区、光标、滚动条、骨架与入场 keyframes、减少动效 | `src/main.tsx` |
| `scripts/check-design-tokens.mjs` | 门禁：源码十六进制必须来自已登记 token | `npm run gate` |

## 漂移检测

```bash
# 表内路径是否都还存在
awk -F'|' '/^\| `/{gsub(/`/,"",$2); gsub(/ /,"",$2); print $2}' docs/architecture/MAP.md \
  | while read p; do [ -e "$p" ] || echo "STALE $p"; done

# 代码目录是否都在表内
find src -name '*.ts' -o -name '*.tsx' | while read p; do
  grep -q "$p" docs/architecture/MAP.md || echo "UNCOVERED $p"
done
```
