# docs — 文档索引

本目录只放产品与进度文档。设计系统在项目根目录的 `DESIGN.md`，AI 协作规则在 `.claude/`。

## 索引

| 文档 | 内容 | 何时查阅 |
|---|---|---|
| [`PRD.md`](PRD.md) | 赛题映射 · 产品定位 · 功能需求 · 数据模型 · 交互规格 · 验收标准 · 范围外 | 判断某功能该不该做、做到什么程度 |
| [`TODO.md`](TODO.md) | 已完成 / 正在做 / 待开发 / 已知问题 | 判断某功能是否已交付 |
| [`architecture/MAP.md`](architecture/MAP.md) | 代码地图：每个文件有什么、谁调它；含漂移检测命令 | 找文件、判断改动波及面时 |
| `assets/` | 文档配图：`hero.png` 工作台截图、`empty-state.png` 空状态星域 | 编写 README 首图时 |

## 目录外的相关文档

| 文档 | 位置 | 内容 |
|---|---|---|
| 项目简介与运行说明 | [`../README.md`](../README.md) | 技术栈 · 命令 · 目录结构 |
| 视觉系统 | [`../DESIGN.md`](../DESIGN.md) | token · 组件规格 · 禁止项 |
| 项目术语 | [`../GLOSSARY.md`](../GLOSSARY.md) | 每个名词对应哪个类型 / 字段 |
| AI 协作规则 | [`../.claude/AGENTS.md`](../.claude/AGENTS.md) | 设计规则 · Loop Engineering |
| 命令与代码规范 | [`../.claude/CLAUDE.md`](../.claude/CLAUDE.md) | 命令 · 目录 · 命名 · 提交 |

## 阅读顺序

首次进入 → `README.md` → `.claude/CLAUDE.md` → `.claude/AGENTS.md` → `PRD.md`。

写任何 UI 前必读 `DESIGN.md`。判断进度看 `TODO.md`。

## 维护约定

- 功能完成 → 先更新 `TODO.md` 的状态，再更新 `PRD.md`（若需求有变），最后提交代码
- 文档与代码不一致时不得静默猜测，说明差异并同步修正
- `PRD.md` §13「范围外」是硬边界，实现期不得自行追加
