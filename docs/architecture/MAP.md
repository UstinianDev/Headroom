# MAP — 代码地图

每行：`路径 | 这里有什么 | 谁调它`。只写真实路径，禁止抽象词。

| 路径 | 这里有什么 | 谁调它 |
|---|---|---|
| `src/main.tsx` | 入口，挂载字体与全局样式 | `index.html` |
| `src/App.tsx` | 顶层组合，持有 `DevicesProvider` 与选中态 | `src/main.tsx` |
| `src/data/types.ts` | `Device` / `BorrowRecord` / 类别与状态枚举 / 中文标签 | 全项目 |
| `src/data/seed.ts` | 28 台设备 + 40 条借用记录的种子构造，日期按相对今天偏移 | `src/store/repository.ts` |
| `src/store/repository.ts` | Mock 仓储：延迟注入、`localStorage` 读写、损坏回落 | `src/store/deviceStore.tsx` |
| `src/store/storage.ts` | 带前缀的 localStorage / sessionStorage 包装，含隐私模式降级 | `src/store/repository.ts` |
| `src/store/deviceStore.tsx` | `DevicesProvider` + `useDevices`，CRUD 的单一数据源 | `src/App.tsx`，各 feature |
| `src/store/selectors.ts` | 派生逾期、筛选排序、看板聚合（状态/分类/趋势/院系） | `src/features/*`，测试 |
| `src/store/selectors.test.ts` | 派发与聚合的行为契约 | `npm test` |
| `src/components/LayoutShell.tsx` | 三区骨架 360 / flex / 320，顶栏 | `src/App.tsx` |
| `src/styles/tokens.css` | `DESIGN.md` token → Tailwind `@theme` | `src/main.tsx` |
| `src/styles/global.css` | 重置、画布渐变、选区、光标、滚动条、减少动效 | `src/main.tsx` |
| `scripts/check-design-tokens.mjs` | 门禁：源码颜色必须来自已登记 token | `npm run gate` |

## 漂移检测

```bash
# 表中列出的路径是否都还存在
git ls-files | grep -c . ; awk -F'|' 'NR>4 && $2 ~ /`/ {gsub(/`/,"",$2); print $2}' docs/architecture/MAP.md | tr -d ' ' | while read p; do [ -e "$p" ] || echo "STALE $p"; done
```
