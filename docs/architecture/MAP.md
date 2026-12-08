# MAP — 代码地图

每行：`路径 | 这里有什么 | 谁调它`。只写真实路径，禁止抽象词。

## 入口与布局

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `index.html` | 页面骨架，挂载 `#root` | 浏览器 |
| `src/vite-env.d.ts` | Vite 环境类型声明 | TypeScript |
| `src/main.tsx` | 入口，挂载字体与 `global.css` | `index.html` |
| `src/App.tsx` | `ToastProvider` + `DevicesProvider` + `Workspace`；三区布局；`MobileDashboard` 抽屉；顶栏 | `src/main.tsx` |
| `src/lib/clock.ts` | `useNow`：全应用共用的当前时刻，30s 走一格 | 列表 / 详情 / 看板 |
| `src/lib/format.ts` | `formatDate` / `formatPrice` / `relativeDays` | 列表 / 详情 |
| `src/lib/greeting.ts` | `greetingSlot` / `greeting`：按时段生成空状态问候 | `DeviceDetail` |
| `src/lib/greeting.test.ts` | 时段边界的行为契约（6 条） | `npm test` |

## 数据

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `src/data/types.ts` | `Device` / `BorrowRecord` / `DeviceCategory` / `DeviceStatus` / `DeviceViewState` / 中文标签 | 全项目 |
| `src/data/seed.ts` | `buildSeed(nowMs)`：28 台设备 + 40 条记录，日期按相对今天偏移 | `src/store/repository.ts` |
| `src/store/storage.ts` | 带前缀的 localStorage / sessionStorage 包装 + 隐私模式降级 | `repository` / `App` |
| `src/store/repository.ts` | Mock 仓储：240–480ms 延迟、读写、损坏回落 | `src/store/deviceStore.tsx` |
| `src/store/deviceStore.tsx` | `DevicesProvider` + `useDevices`：CRUD、选中态、加载/错误相位 | `App`、三个 feature |
| `src/store/selectors.ts` | `deriveViewState` / `toRows` / `applyFilters` / `stateBuckets` / `categoryBuckets` / `trend7d` | 三个 feature、测试 |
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
| `src/components/SheetHandle.tsx` | 抽屉抓手：拖拽跟随手指，过阈值关闭；`onDark` 切浅色 | `App` 详情与看板抽屉 |

## 功能模块

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `src/features/device-list/DeviceList.tsx` | 列表容器：骨架 / 空态 / 行渲染 / 键盘导航 / 底部计数 | `App` |
| `src/features/device-list/DeviceFilters.tsx` | 搜索、状态单选、类别多选、排序、清除 | `DeviceList` |
| `src/features/device-list/DeviceRow.tsx` | 单行：圆点选中态、状态徽标、逾期天数、拖拽手势 | `DeviceList` |
| `src/features/device-list/useDragToDetail.ts` | 8px 阈值拖拽、指针捕获、落点判定、吞掉拖拽后补发的 click | `DeviceList` |
| `src/features/device-list/DragGhost.tsx` | 跟随指针的设备卡（portal） | `DeviceList` |
| `src/features/device-detail/DeviceDetail.tsx` | 视图/编辑/新建三态切换，CRUD 调用，确认框 | `App` |
| `src/features/device-detail/DeviceOverview.tsx` | 概览：头部、字段、状态切换、借用记录、新建入口 | `DeviceDetail` |
| `src/features/device-detail/DeviceForm.tsx` | 新建/编辑共用表单 | `DeviceDetail` |
| `src/features/device-detail/validateDraft.ts` | 编号唯一 / 名称非空 / 价格非负 | `DeviceForm`、测试 |
| `src/features/device-detail/validateDraft.test.ts` | 表单校验的行为契约（9 条） | `npm test` |
| `src/features/device-detail/draftDefaults.ts` | `initialDraft` / `filledOrDefault` | `DeviceForm` |
| `src/features/device-detail/editGuard.ts` | `shouldLeaveEdit` / `shouldLeaveCreate`：切换选中时退出表单 | `DeviceDetail` |
| `src/features/device-detail/editGuard.test.ts` | 表单退出的行为契约（7 条） | `npm test` |
| `src/features/device-detail/BorrowTimeline.tsx` | 借用时间线，区分借用中 / 已还 / 逾期 | `DeviceOverview` |
| `src/features/dashboard/Dashboard.tsx` | 看板容器，计算聚焦类别并下发 | `App` |
| `src/features/dashboard/FocusBar.tsx` | 「当前聚焦」+ 可借数计数动画 | `Dashboard` |
| `src/features/dashboard/StatusDistribution.tsx` | 状态分布计数与占比条 | `Dashboard` |
| `src/features/dashboard/CategoryBars.tsx` | 分类占用，聚焦时提亮、其余压暗 | `Dashboard` |
| `src/features/dashboard/TrendChart.tsx` | 自研 SVG 折线 + 面积渐变，数据源随聚焦切换 | `Dashboard` |
| `src/features/dashboard/OverdueList.tsx` | 逾期清单与逾期天数 | `Dashboard` |
| `src/features/dashboard/useCountUp.ts` | 数字 0→目标，仅首次播放 | `FocusBar` |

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
