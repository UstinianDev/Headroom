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
| `--color-surface-subtle` | `#f7f4ee` | 行 hover、按钮 hover |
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
| `--color-muted` | `#66635d` | 次要标签 |
| `--color-muted-soft` | `#605d57` | 说明文字、时间戳 |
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

**实测矩阵**（2026-12-09 用 WCAG 公式逐对算过，最差组合是 `muted` 在 `surface-strong` 上）：

| 前景 \ 背景 | canvas | surface | subtle | card | strong |
|---|---|---|---|---|---|
| `body` | 10.34 | 10.90 | 9.93 | 9.02 | 8.32 |
| `muted` | 5.68 | 5.99 | 5.45 | 4.95 | **4.57** |
| `muted-soft` | 6.23 | 6.56 | 5.98 | 5.43 | 5.01 |

> 旧的 `muted #6c6a64` / `muted-soft #726f67` 在选中行 `surface-card` 上只有 4.48 / 4.15，不达标；已按上表替换。**任何新增背景色都必须重算这张表**，只换 token 不重算等于没做。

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
| `--text-display` | `2.5rem` / 1.15 | 页面级标题 |
| `--text-title` | `1.5rem` / 1.3 | 区块标题、空状态主文案 |
| `--text-subtitle` | `1.25rem` / 1.4 | 卡片标题、确认框标题 |
| `--text-copy` | `1rem` / 1.6 | 正文 |
| `--text-caption` | `0.875rem` / 1.5 | 说明、时间戳、表单辅助 |
| `--text-label` | `0.8125rem` / 1.4 | 标签、按钮、列表副行 |
| `--text-micro` | `0.75rem` / 1.35 | 徽标、极次要 |

### 3.2 规则

- 衬线**不进入** UI 标签、按钮、表格单元格、表单
- 所有数值列（金额、日期、计数、资产编号）加 `font-variant-numeric: tabular-nums`
- 展示字号用 500，不用 700；负字距不小于 `-0.02em`
- 正文字宽 65–75ch；表格可放宽到 120ch
- **衬线数字必须开 `lining-nums`**：Cormorant 默认旧式数字会把 `13` 读成 `I3`、`TBS1102` 读成 `TBSIIO2`
- **中西混排的展示标题用 `MixedTitle`**：Cormorant 大写字高只有 0.625em，汉字约占 0.88em，拉丁段需放大到 1.36em 才视觉等高
- 看板大数字不用衬线，用 Inter 500 + `tabular-nums`——这屏最先被扫到的数字不能有歧义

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

**实测口径**：组间 16px（`gap-4`），组内 6px（`gap-1.5`），列表行内 6px（`gap-1.5`）。
组间与组内之比 2.7:1，扫读时能自然分块。侧栏两侧统一 `px-5`，筛选区、列表行、计数条共用。

### 4.2 圆角

| Token | 值 | 用途 |
|---|---|---|
| `--radius-sm` | `8px` | 徽标、胶囊按钮、列表内小控件 |
| `--radius-md` | `12px` | 按钮、输入框、下拉面板 |
| `--radius-lg` | `16px` | 卡片、事实块、Toast |
| `--radius-xl` | `20px` | 抽屉、弹层、确认框 |
| `--radius-pill` | `9999px` | 状态徽标、悬浮按钮 |

**连续曲率**：全局 `corner-shape: squircle`。超椭圆比圆弧更「收」，所以数值比纯圆弧方案整体上调一档，视觉圆润度才与旧版相当。浏览器不支持时整条声明被忽略，自动降级为普通圆角。

**嵌套关系**：内层圆角 = 外层圆角 − 内边距。同级面板用同一档，不出现「大卡片里套小卡片各用一套圆角」。

### 4.3 层级

**描边或阴影，二选一，不叠加。**

- 奶油区：优先靠 `surface` 与 `surface-card` 的 1–3% 色阶差分块，**不画边框**
- 必须有边界时用 `ring-1`（内描边）而非 `border`，避免改变布局尺寸
- 深色看板：靠留白分层，不画分隔线；顶部 1px `rgba(255,255,255,0.08)` 内高光托住上沿
- 浮层（抽屉、弹层、Toast、下拉）：`0 8px 24px rgba(20,20,19,0.12)` 起，确认框用 `0 24px 64px`

禁止零偏移彩色光晕。

### 4.4 深色区渐变

深色看板不允许纯平（与 `AGENTS.md` §2.1 一致）：

```css
background-image: linear-gradient(180deg, var(--color-dark-soft) 0%, var(--color-dark) 58%);
```

上到下约 4% 亮度差，肉眼几乎看不出渐变，但消除了「一块死黑」的平塌感。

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

- 高 44px，内边距 `12px 20px`，圆角 `--radius-md`
- hover：primary 加深至 `--color-primary-active`；secondary 底变 `--color-surface-subtle`
- focus-visible：2px `--color-primary` 描边 + 2px 偏移
- active：`scale(0.96)`，90ms 到按下、140ms 弹簧回弹
- disabled：50% 不透明，`cursor: not-allowed`
- loading：左侧 16px 旋转指示，**文字保留占位宽度防抖动**
- secondary 用 `ring-1` 而非 `border`：白底在奶油画布上不描边会浮不起来，但描边不该改变布局尺寸

### 5.2 列表行（DeviceRow）

- 高 72px，内边距 `--space-4 --space-5`
- 选中：底变 `--color-surface-card`，名称前出现 6px 珊瑚圆点，名称转 `--color-ink` 500
- **不用单边色条做选中态**——单边色条是捷径，圆点加底色的组合更安静也更好扫读
- hover：底变 `--color-surface-subtle`（`#f7f4ee`），位移 0
- 内含：名称（15px 500 ink）、资产编号 · 类别 · 地点（13px muted-soft）、状态徽标
- 行高 72px 的理由：热区底线 28px，行内两行文字 + 上下留白要装得下 40px 的主热区

### 5.3 状态徽标

- 高 22px，`--radius-pill`，内边距 `4px 10px`
- 8px 圆点 + 文字，圆点用状态色，文字用 `--color-body`
- 底为状态色 10% 透明，**不描边**

### 5.4 输入框

- 高 44px，`--radius-md`，`ring-1` `--color-hairline`
- focus：`ring-2` `--color-primary/35`
- error：`ring-1` `--color-error`，下方 13px 错误文案
- 占位文字 `--color-muted-soft`

### 5.4.1 下拉（Popover）

- **不用原生 `<select>`**：展开层由系统绘制，无法跟随设计系统
- 触发器：`surface-card/70` 底 + 12px 圆角，40px 热区（`h-9`）
- 面板：`surface` 底 + `0 12px 32px` 阴影，最大高 264px
- 选项：36px 高，选中项 `primary-soft` 底
- 按钮在下半屏时**向上弹**，避免面板出视口

### 5.5 图表（自研 SVG）

- 看板内部**靠留白分层，不画分隔线、不做嵌套卡片**——卡内套卡是懒办法，深色区尤其会糊成一片；分隔线在深色区会显脏
- 分区之间 `gap-7`（28px）
- 坐标轴与网格：深色区用 `rgba(255,255,255,0.08)`，奶油区用 `--color-hairline`
- 数据序列主色 `--color-primary`，辅助序列 `--color-in-use`
- 分类占用条形：高度 8px，圆角 4px，背景轨道 `rgba(255,255,255,0.06)`
- 数值标签 13px `tabular-nums`
- 全 0 时不画折线，改为「这七天没有借出」——一条压在基线上的直线会被误读成「有数据但都是 0」
- 不使用渐变填充、发光、3D

### 5.6 Toast

- 右上角，距顶 24px 距右 24px，最大宽 360px
- 底 `--color-dark`，字 `--color-on-dark`，圆角 `--radius-lg`
- 左侧 8px 状态色圆点
- 进出 180ms，停留 3 秒
- `role="status"` + `aria-live="polite"`

### 5.7 空状态

- 居中偏上，最大宽 380px
- 主文案用衬线 1.5rem，必须开 `lining-nums`
- 副文案 14px `--color-muted`
- 一个动作按钮，primary 或 ghost
- 星域层在文字下方，**文字块 `pointer-events-none`**，否则点标题区没有涟漪

### 5.8 骨架屏

- 底 `--color-hairline-soft`，`--radius-sm`
- 呼吸动画 1.6s 循环，透明度 0.6 ↔ 1
- 行高与真实内容一致（72px），避免加载完成时跳动
- `prefers-reduced-motion` 时静止

### 5.9 分屏把手

- 热区 12px，可见线 1px（平时发丝级，悬停/拖拽时才亮到 2px 珊瑚）
- 悬停或聚焦时热区中心出现三颗点的抓握点，`surface` 底 + 轻阴影
- `role="separator"` + `aria-valuenow/min/max`，可键盘操作
- 拖拽期间只写 CSS 变量改布局，**不触发整页重渲染**
- Esc 回正上一次宽度、双击复位、方向键 ±16px / Shift ±64px / Home 复位

### 5.10 插入线（拖拽重排）

- 2px 珊瑚横线 + 两端 8px 圆点
- 画在滚动容器**内部**，位置取行的 `offsetTop`——画在容器外会因滚动而错位或消失
- 首行上方与末行下方都要有落点

### 5.11 图标

- 视觉尺寸 16px，描边 1.75（Lucide 默认 2 在 14px 下会把字腔糊掉）
- 内联小标记（清除、下拉箭头）用 14px / 描边 2
- 热区由外层按钮负责，最小 36px；图标本身不承担点击面积

---

## 6. 动效

| 场景 | 时长 | 曲线 |
|---|---|---|
| hover / 颜色过渡 | 120ms | `ease-out` |
| 按钮按下 | 90ms → `scale(0.96)` | `ease-out` |
| 按钮回弹 | 140ms | `--ease-spring`（带过冲） |
| 面板切换 | 200ms | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Toast 进出 | 180ms | `ease-out` |
| 抽屉回弹 | 320ms | 弹簧，阻尼比 ≈ 1.0 |
| 骨架呼吸 | 1600ms | `ease-in-out` 循环 |

### 6.1 拖拽必须无过渡

拖拽期间（抽屉抓手、分屏把手、列表重排）**一律关掉 `transition`**。有过渡就有滞后，面板会以固定的 N 毫秒追手指，手感是「拖湿海绵」。拖拽跟手，松手才交给弹簧曲线。

### 6.2 物理阻尼

弹簧用 `src/lib/spring.ts` 的解析解采样成 CSS `linear()`，**不用 `cubic-bezier`**：贝塞尔表达不了「轻微过冲后稳住」，也吃不下初速度。

- 阻尼比取 0.85–1.0（苹果 UI 的常用区间）：不过冲，但收尾是「稳住」而不是「停住」
- 松手判定看**投影位置**（当前位移 + 速度 × 180ms），不看当前位移。快甩 120px 会关，慢拖 40px 不关
- `prefers-reduced-motion` 时退回无动画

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
- 衬线数字不开 `lining-nums`（`13` 会被读成 `I3`）
- 拖拽过程中挂 `transition`（面板会落后手指）
- 满宽 `border` 做分块（用 `ring-1` 或色阶差，避免改变布局尺寸）
- 深色看板内画分隔线（会显脏，用留白分层）
- 原生 `<select>`（展开层无法跟随设计系统）
- 按行新建的事件回调传给 `memo` 组件（会让整列 memo 失效）
- 深色区正文用 `font-semibold` 以上（反白字在深底上会「发胖」；标题与强调数字可用 `font-medium`）
