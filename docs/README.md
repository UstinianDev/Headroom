# docs — 文档入口

**从这里进入，不要逐个目录翻。** 每份文档只回答一类问题，按需跳转。

## 1. 按问题找文档

| 你想知道 | 看这里 | 谁维护 |
|---|---|---|
| 项目是什么、怎么跑起来 | [`../README.md`](../README.md) | 随功能更新 |
| 现在能做什么、还差什么 | [`TODO.md`](TODO.md) | 每轮 Gate 通过后 |
| 需求、数据模型、验收标准 | [`PRD.md`](PRD.md) | 需求变更时 |
| 交付清单、视频脚本、风险 | [`DELIVERY.md`](DELIVERY.md) | 交付前 |
| 某个文件是干什么的、谁调它 | [`architecture/MAP.md`](architecture/MAP.md) | 每次新增/删除文件 |
| 颜色、字号、圆角、组件规格 | [`../DESIGN.md`](../DESIGN.md) | 改视觉时 |
| 某个名词对应哪个类型 | [`../GLOSSARY.md`](../GLOSSARY.md) | 引入新概念时 |
| AI 协作规则、设计禁令、Gate | [`../.claude/AGENTS.md`](../.claude/AGENTS.md) | 规则变更时 |
| 命令、目录、代码规范、提交格式 | [`../.claude/CLAUDE.md`](../.claude/CLAUDE.md) | 工程约定变更时 |

## 2. 阅读链路

Agent 或新人按这一条走，不要一次读全部：

```
README.md（是什么）
  → .claude/CLAUDE.md（怎么跑、怎么改）
    → docs/architecture/MAP.md（改哪个文件）
      → 按需：PRD.md（该不该做）/ DESIGN.md（长什么样）/ GLOSSARY.md（叫什么）
        → 交付期：DELIVERY.md
```

**判断进度只看 `TODO.md`。判断需求只看 `PRD.md`。两者都不重复对方的内容。**

## 3. 文档分层与职责边界

| 层 | 文件 | 只写什么 | 不写什么 |
|---|---|---|---|
| 入口 | `README.md` | 定位、技术栈、命令、数据说明 | 需求细节、进度 |
| 需求 | `docs/PRD.md` | 做什么、数据模型、验收标准、范围外 | 进度、交付流程 |
| 进度 | `docs/TODO.md` | 已交付能力、待办、已知问题 | 需求本身 |
| 交付 | `docs/DELIVERY.md` | 交付物、演示脚本、风险 | 需求、进度 |
| 视觉 | `DESIGN.md` | token、组件规格、禁止项 | 实现细节 |
| 代码地图 | `docs/architecture/MAP.md` | 每个文件的职责与调用方 | 设计理由 |
| 术语 | `GLOSSARY.md` | 名词 → 类型/字段 | 使用说明 |
| 规则 | `.claude/AGENTS.md` / `.claude/CLAUDE.md` | 约束与流程 | 项目事实 |

**同一事实只在一处写。** 别的地方要引用就链接，不复制。

## 4. 维护规则

1. **功能完成 → 先改 `TODO.md`，再改 `PRD.md`（若需求有变），最后提交代码。**
2. **新增或删除文件 → 同步 `MAP.md`。** 漂移检测命令见该文件末尾。
3. **改 UI → 重拍 `assets/` 配图**（`.claude/AGENTS.md` §3.7）。
4. **改颜色/字号/圆角 → 同步 `DESIGN.md`**，并重算对比度矩阵。
5. **文档与代码不一致时不得静默猜测**：说明差异，同步修正。

## 5. 文件大小约定

| 文档 | 上限 | 超了怎么办 |
|---|---|---|
| `.claude/CLAUDE.md` | 200 行 | 拆到 `AGENTS.md` 或 `docs/` |
| 其余单份文档 | 400 行 | 按主题拆分，在原处留一行链接 |

当前全部在限内（最长 `PRD.md` 397 行）。**拆分时原文档保留索引，不把读者引到空目录。**
