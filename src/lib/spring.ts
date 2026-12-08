export interface SpringConfig {
  stiffness: number
  damping: number
  mass: number
}

/**
 * 阻尼比。1 为临界阻尼（最快且不过冲），< 1 会过冲，> 1 收尾拖沓。
 * 苹果 UI 大量使用 0.85–1.0：不过冲，但收尾有「稳住」而不是「停住」。
 */
export function dampingRatio(c: SpringConfig): number {
  return c.damping / (2 * Math.sqrt(c.stiffness * c.mass))
}

/** 角频率（rad/s） */
export function naturalFrequency(c: SpringConfig): number {
  return Math.sqrt(c.stiffness / c.mass)
}

/**
 * 位移的解析解，目标为 1、起点为 0。
 * v0 是归一化初速度：单位「每秒」，1 表示一秒走完全程。
 */
function stepResponse(t: number, w0: number, zeta: number, v0: number): number {
  const a = zeta * w0
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta)
    return 1 - Math.exp(-a * t) * (Math.cos(wd * t) + ((a - v0) / wd) * Math.sin(wd * t))
  }
  if (zeta === 1) {
    return 1 - Math.exp(-a * t) * (1 + (w0 - v0) * t)
  }
  const root = Math.sqrt(a * a - w0 * w0)
  const r1 = -a + root
  const r2 = -a - root
  const c1 = (v0 + r2) / (r2 - r1)
  const c2 = 1 - c1
  return 1 - c1 * Math.exp(r1 * t) - c2 * Math.exp(r2 * t)
}

/**
 * 生成 CSS linear() 缓动。
 *
 * 为什么不用 cubic-bezier：贝塞尔无法表达「轻微过冲后稳住」，
 * 也吃不下初速度——同样的曲线，甩一下和推一下的收尾必须不同。
 */
export function springEasing(
  c: SpringConfig,
  v0 = 0,
  options: { samples?: number; maxDuration?: number; minDuration?: number } = {},
): { duration: number; easing: string } {
  const { samples = 40, maxDuration = 600, minDuration = 120 } = options
  const w0 = naturalFrequency(c)
  const zeta = dampingRatio(c)
  const decay = zeta * w0
  // 振幅衰减到 1/1000 视为静止；decay 为 0 时退化为固定上限
  const settle = decay > 0 ? Math.log(1000) / decay : maxDuration / 1000
  const duration = Math.round(Math.min(maxDuration, Math.max(minDuration, settle * 1000)))
  const total = duration / 1000

  const points: number[] = []
  for (let i = 0; i < samples; i += 1) {
    const t = (i / (samples - 1)) * total
    points.push(Number(stepResponse(t, w0, zeta, v0).toFixed(4)))
  }
  // 首尾必须精确：CSS linear() 的终点就是元素最终位置
  points[0] = 0
  points[points.length - 1] = 1

  return { duration, easing: `linear(${points.join(', ')})` }
}

/**
 * 甩动投影：松手后「如果继续按当前速度再滑 180ms 会到哪里」。
 * iOS 抽屉按投影位置判断开合，而不是按松手时的距离——
 * 所以快速轻扫 40px 会关，慢慢拖 120px 反而不关。
 */
export function projectOffset(offset: number, velocityPerMs: number, horizonMs = 180): number {
  return offset + velocityPerMs * horizonMs
}

/**
 * 把像素速度换算成归一化初速度：剩余距离 d 上，v（px/s）对应 v/d。
 * d 为 0 时无位移可补，返回 0。
 */
export function normalizeVelocity(velocityPerMs: number, distance: number): number {
  if (distance <= 0) return 0
  return (velocityPerMs * 1000) / distance
}
