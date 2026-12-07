---
version: alpha
name: headroom
description: 校园设备借用中台的视觉系统。暖奶油画布 + 珊瑚强调 + 深色看板栏。衬线只用于页面级标题，UI 与数据一律无衬线。
derived_from: 全局 ~/.claude/DESIGN.md（Claude 品牌系统），仅保留本项目所需部分并补充 Operate 场景规格
---

# Headroom — 设计系统

> 本文件是项目级视觉真理。写任何 UI 前必读。
> 与 `.claude/AGENTS.md` §2 冲突时以 AGENTS.md 为准。

---

## 1. 设计立场

这是 **Operate** 场景：用户是在做任务，不是被说服。视觉的目标是让工具消失在任务里——扫读快、状态清楚、不出怪。

所以：排版精度、数据密度、七态完备优先于视觉冲击；珊瑚只做强调不做装饰；动效只承载状态。

---

## 2. 颜色

### 2.1 画布与表面

| Token | 值 | 用途 |
|---|---|---|
| `--color-canvas` | `#faf9f5` | 页面底色 |
| `--color-canvas-warm` | `#f5f0e8` | 对角渐变终点，用于实现「非纯平」 |
| `--color-surface` | `#ffffff` | 列表行、卡片、输入框底 |
| `--color-surface-card` | `#efe9de` | 次级卡片、选中行背景 |
| `--color-surface-strong` | `#e8e0d2` | 强调区带 |
| `--color-dark` | `#181715` | 看板栏底色 |
| `--color-dark-elevated` | `#252320` | 看板内卡片 |
| `--color-dark-soft` | `#1f1e1b` | 看板内嵌块 |

### 2.2 线与文字

| Token | 值 | 用途 |
|---|---|---|
| `--color-hairline` | `#e6dfd8` | 1px 描边、分隔线 |
| `--color-hairline-soft` | `#ebe6df` | 同区带内的弱分隔 |
| `--color-ink` | `#141413` | 标题与主文字 |
| `--color-body` | `#3d3d3a` | 正文 |
| `--color-muted` | `#6c6a64` | 次要标签 |
| `--color-muted-soft` | `#726f67` | 说明文字、时间戳 |
| `--color-on-dark` | `#faf9f5` | 深色区主文字 |
| `--color-on-dark-soft` | `#a09d96` | 深色区次要文字 |

### 2.3 强调与状态

| Token | 值 | 用途 |
|---|---|---|
| `--color-primary` | `#cc785c` | 品牌强调、选中态、图表序列、聚焦 |
| `--color-primary-strong` | `#ab5c43` | 主按钮底色（白字 4.83:1，小字达标） |
| `--color-primary-active` | `#a9583e` | 按下 |
| `--color-primary-soft` | `#f2e4dc` | 选中背景、徽标底 |
| `--color-available` | `#5db872` | 可借 |
| `--color-in-use` | `#5db8a6` | 使用中 |
| `--color-maintenance` | `#d4a017` | 维修中 |
| `--color-overdue` | `#c64545` | 逾期（浅色区） |
| `--color-overdue-on-dark` | `#e06b6b` | 逾期（深色区，5.53:1） |
| `--color-error` | `#c64545` | 校验错误 |
| `--color-success` | `#5db872` | 操作成功 |

### 2.4 使用规则

- 珊瑚只出现在：主按钮、当前选中行指示条、聚焦环、图表强调序列
- 状态色只用于状态点、状态徽标、逾期数字，不做大面积填充
- 深色区内部不出现珊瑚大面积填充；珊瑚在深色上改用 `--color-primary-soft` 提亮
- 禁止 Tailwind 默认色板；禁止紫色系

### 2.5 对比度

- 正文与占位文字 ≥ 4.5:1
- 大字号（≥18px 或 ≥14px 粗体）≥ 3:1
- 深色区次要文字用 `--color-on-dark-soft`，不用灰色

---

## 3. 字体

| 角色 | 字体 | 用途 |
|---|---|---|
| 展示 | Cormorant Garamond 500 | 页面级大标题、空状态主文案、看板大数字 |
| UI | Inter 400/500 | 标签、按钮、表格、表单、正文 |
| 等宽 | JetBrains Mono | 资产编号、代码片段 |

### 3.1 字号阶梯

固定 rem，不用 clamp。

| Token | 值 | 用途 |
|---|---|---|
| `--text-display` | `2.25rem` / 1.15 | 页面级标题 |
| `--text-title` | `1.375rem` / 1.3 | 区块标题 |
| `--text-subtitle` | `1.125rem` / 1.4 | 卡片标题 |
| `--text-body` | `0.9375rem` / 1.55 | 正文 |
| `--text-label` | `0.875rem` / 1.4 | 标签、按钮 |
| `--text-caption` | `0.8125rem` / 1.4 | 说明、时间戳 |
| `--text-micro` | `0.75rem` / 1.4 | 徽标、极次要 |

### 3.2 规则

- 衬线**不进入** UI 标签、按钮、表格单元格、表单
- 所有数值列（金额、日期、计数、资产编号）加 `font-variant-numeric: tabular-nums`
- 展示字号用 500，不用 700；负字距不小于 `-0.02em`
- 正文字宽 65–75ch；表格可放宽到 120ch

---

## 4. 间距与圆角

### 4.1 间距（4px 基准）

| Token | 值 |
|---|---|
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-6` | `24px` |
| `--space-8` | `32px` |
| `--space-12` | `48px` |

规则：组内紧、组间松；标题上方的留白大于下方。

### 4.2 圆角

| Token | 值 | 用途 |
|---|---|---|
| `--radius-sm` | `6px` | 徽标、小控件 |
| `--radius-md` | `8px` | 按钮、输入框、列表行 |
| `--radius-lg` | `12px` | 卡片、面板 |
| `--radius-xl` | `16px` | 抽屉、弹层 |
| `--radius-pill` | `9999px` | 状态徽标 |

卡片圆角锁 12–16px。胶囊只用于小控件。

### 4.3 层级

**描边或阴影，二选一，不叠加。**

- 奶油区：1px `--color-hairline` 描边，无阴影
- 深色看板：1px `rgba(255,255,255,0.06)` 描边
- 浮层（抽屉、弹层、Toast）：`0 8px 24px rgba(20,20,19,0.12)`，带偏移与柔化模糊

禁止零偏移彩色光晕。

---

## 5. 组件规格

每个交互组件必须有七态：default / hover / focus-visible / active / disabled / loading / error。

### 5.1 Button

| 变体 | 底 | 字 | 描边 |
|---|---|---|---|
| primary | `--color-primary` | `#ffffff` | 无 |
| secondary | `--color-surface` | `--color-ink` | `--color-hairline` |
| ghost | 透明 | `--color-body` | 无 |
| danger | `--color-error` | `#ffffff` | 无 |

- 高 40px，内边距 `12px 20px`，圆角 `--radius-md`
- hover：primary 加深至 `--color-primary-active`；secondary 底变 `--color-surface-card`
- focus-visible：2px `--color-primary` 描边 + 2px 偏移
- active：`scale(0.98)`，80ms
- disabled：50% 不透明，`cursor: not-allowed`
- loading：左侧 16px 旋转指示，**文字保留占位宽度防抖动**

### 5.2 列表行（DeviceRow）

- 高 64px，内边距 `--space-3 --space-4`
- 选中：底变 `--color-surface-card`，名称前出现 6px 珊瑚圆点，名称转 `--color-ink` 500
- **不用单边色条做选中态**——单边色条是捷径，圆点加底色的组合更安静也更好扫读
- hover：底变 `#f7f4ee`，位移 0
- 内含：资产编号（等宽 12px muted）、名称（14px 500 ink）、状态徽标、类别 · 地点（13px muted）

### 5.3 状态徽标

- 高 22px，`--radius-pill`，内边距 `4px 10px`
- 8px 圆点 + 文字，圆点用状态色，文字用 `--color-body`
- 底为状态色 12% 透明

### 5.4 输入框

- 高 40px，`--radius-md`，1px `--color-hairline`
- focus：1px `--color-primary` + 2px 柔和外环
- error：1px `--color-error`，下方 13px 错误文案
- 占位文字 `--color-muted-soft`

### 5.5 图表（自研 SVG）

- 看板内部**用分隔线分区，不做嵌套卡片**——卡内套卡是懒办法，深色区尤其会糊成一片
- 坐标轴与网格：深色区用 `rgba(255,255,255,0.08)`，奶油区用 `--color-hairline`
- 数据序列主色 `--color-primary`，辅助序列 `--color-in-use`
- 分类占用条形：高度 8px，圆角 4px，背景轨道 `rgba(255,255,255,0.06)`
- 数值标签 12px `tabular-nums`
- 不使用渐变填充、发光、3D

### 5.6 Toast

- 右上角，距顶 24px 距右 24px，最大宽 360px
- 底 `--color-dark`，字 `--color-on-dark`，圆角 `--radius-lg`
- 左侧 8px 状态色圆点
- 进出 180ms，停留 3 秒
- `role="status"` + `aria-live="polite"`

### 5.7 空状态

- 居中偏上，最大宽 320px
- 主文案用衬线 1.375rem
- 副文案 13px `--color-muted`
- 一个动作按钮，primary 或 ghost

### 5.8 骨架屏

- 底 `--color-hairline-soft`，`--radius-sm`
- 呼吸动画 1.6s 循环，透明度 0.6 ↔ 1
- 行高与真实内容一致，避免加载完成时跳动
- `prefers-reduced-motion` 时静止

---

## 6. 动效

| 场景 | 时长 | 曲线 |
|---|---|---|
| hover / active | 80–120ms | `ease-out` |
| 面板切换 | 200ms | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Toast 进出 | 180ms | `ease-out` |
| 列表重排 | 220ms | 弹簧，无回弹 |
| 骨架呼吸 | 1600ms | `ease-in-out` 循环 |

### 唯一授权时刻

首次进入（`sessionStorage` 无标记时）播放一次：

1. 列表行 40ms 步进淡入（最多 8 行参与，其余直接呈现）
2. 看板数字 0 计数到目标，700ms
3. 详情面板从 8px 上移淡入，200ms

`prefers-reduced-motion: reduce` 时全部跳过。

**除此之外没有任何页面级入场序列。** 禁止逐区块渐入、无限循环动效、超过 250ms 的状态过渡。

---

## 7. 浏览器原生表面

这些细节决定页面是「做出来的」还是「拼出来的」：

- 文字选中色：`--color-primary-soft`，选中文字保持 `--color-ink`
- 输入光标：`--color-primary`
- 滚动条：宽 10px，轨道透明，滑块 `#d8d0c4`，hover `#c4bbae`
- 焦点环：2px `--color-primary` + 2px 偏移，不用浏览器默认蓝
- 链接下划线：`text-underline-offset: 3px`
- 表格数字：`tabular-nums`，右对齐

---

## 8. 禁止项速查

- 紫色 / 靛蓝 / 蓝紫渐变
- 纯平背景（用画布渐变）
- 噪点纹理（`feTurbulence`）
- 网格底纹
- Hero + 三卡片
- 完美居中
- 等宽多栏
- Tailwind 默认色板
- 组件库默认样式
- Emoji 图标
- 线性缓动 `ease-in-out`（骨架呼吸除外）
- 渐变文字
- 玻璃拟态做装饰
- 单边色条（选中指示条除外，那是状态）
- 硬偏移阴影
- 零偏移彩色光晕
- 衬线进入 UI 标签
- 装饰性动效
- 居中 spinner 代替骨架屏
- 「暂无数据」式空状态
