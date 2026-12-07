# GLOSSARY — 项目术语

代码里出现的名词必须能在这里找到，找不到说明是新概念，先补进来再写代码。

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
| 授权时刻 | `.claude/AGENTS.md` §2.3 | 首次进入的三区落位动效，只播一次 | 不是入场动画序列 |
| Gate | `.claude/AGENTS.md` §3.2 | typecheck + build + 关键交互手测 | 不是 CI |
| Mock 延迟 | `repository.PROD_LATENCY` | 240–480ms，用于真实触发加载态 | 不是网络请求 |
