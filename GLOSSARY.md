# GLOSSARY — 项目术语

代码里出现的名词必须能在这里找到。找不到说明是新概念，先补进来再写代码。

## 领域概念

| 术语 | 代码位置 | 含义 | 不是什么 |
|---|---|---|---|
| Device | `src/data/types.ts` `Device` | 一台可借设备，有资产编号 | 不是「资源」，避免与类别混淆 |
| DeviceCategory | `CATEGORIES` | 6 类设备：笔记本 / 相机 / 投影 / 实验仪器 / VR 头显 / 音频 | 不是标签，分类是封闭枚举 |
| DeviceStatus | `STATUSES` | 落库状态：`available` / `in-use` / `maintenance` | 不含 `overdue` |
| DeviceViewState | `DeviceViewState` | 界面状态：三种落库状态 + 派生的 `overdue` | 不是字段，不落库 |
| overdue | `deriveViewState` | `in-use` 且未归还记录的 `dueAt` 早于当前时刻 | 不是 `status` 的一个值 |
| BorrowRecord | `src/data/types.ts` `BorrowRecord` | 一次借用，`returnedAt === null` 表示进行中 | 不是日志，它是业务事实 |
| activeRecord | `selectors.toRows` | 某设备当前未归还的那条借用记录 | 每台设备最多一条 |
| viewState | `DeviceRow.viewState` | 行的展示状态，由 `activeRecord` 与当前时刻算出 | 与 `status` 同名会误导 |
| 余量 / headroom | 产品概念 | 可借出设备的数量与价值，看板首屏回答的问题 | 不是库存总量 |
| 聚焦 / focus | `selectedId` 传播到看板 | 选中设备后看板按该设备的类别收窄 | 不是搜索 |

## 交互概念

| 术语 | 代码位置 | 含义 | 不是什么 |
|---|---|---|---|
| 双落点拖拽 | `useDragToDetail` + `DropIntent` | 同一个 8px 拖拽，落主界面=选中、落侧栏行间=重排 | 不是两套手势 |
| 缝隙 / gap | `src/lib/reorder.ts` | 插入位，取值 `0..n`；`0` 是第一行之前，`n` 是末行之后 | 不是行下标 |
| 手动顺序 / custom | `SortMode` 的 `'custom'` | 拖拽重排产生的排序，直接沿用 `devices` 数组次序 | 不是可比较的排序键 |
| 投影位置 | `projectOffset` | 松手后「按当前速度再滑 180ms 会到哪」，抽屉按它决定关不关 | 不是松手时的实际位移 |
| 弹簧曲线 | `springEasing` | 解析解采样成 CSS `linear()`，带初速度 | 不是 `cubic-bezier` |
| 乐观提交 | `deviceStore.commit` | 先落界面再写盘，失败回滚 | 不是「等后端返回」 |
| 表单态 | `useDetailMode` 的 `mode` | `view` / `edit` / `create`；`create` 与 `edit` 都让面板可见 | 不是面板可见性本身 |
| 关闭请求 / closeNonce | `DeviceDetail` | 外层只能清选中，表单态要靠这个显式退出 | 不是 `select(null)` |

## 工程概念

| 术语 | 代码位置 | 含义 | 不是什么 |
|---|---|---|---|
| 授权时刻 | `.claude/AGENTS.md` §2.3 | 首次进入的三区落位动效，只播一次 | 不是入场动画序列 |
| Gate | `.claude/AGENTS.md` §3.2 | `npm run gate` + 关键交互手测 | 不是 CI |
| 颜色纪律 | `scripts/check-design-tokens.mjs` | 源码十六进制必须来自已登记 token | 不是 lint 规则（lint 做不到） |
| 模拟延迟 | `src/store/repository.ts` `LATENCY_MIN/MAX` | 240–480ms，**仅首次加载**用于触发骨架屏 | 不是网络请求，写操作不走它 |
