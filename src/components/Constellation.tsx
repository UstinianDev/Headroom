import { useCallback, useEffect, useRef } from 'react'

/**
 * 深度：右上角最深，朝左下角依次变浅。
 * 归一化坐标右上角 (1,0)、左下角 (0,1)，取 (nx - ny + 1) / √2：
 * 右上为 √2，左下为 0。
 */
export function signedDepth(nx: number, ny: number): number {
  return (nx - ny + 1) / Math.SQRT2
}

/** 等距网格：横向纵向间距一致，格点位置严格规则 */
const GRID_COLS = 46
const GRID_ROWS = 30

/**
 * 文案禁区：与 EmptyState 里那块 max-w-[340px] 的文本块对应。
 * 星点与光晕都不许进这块，否则会压在标题和说明上。
 * 取百分比是相对整个星点层，留足余量。
 */
// 实测文案占比 x 27.4–72.6% / y 40.6–59.4%，各留 1% 余量，刚好不碰
const TEXT_SAFE = { x0: 26.4, x1: 73.6, y0: 39.6, y1: 60.4 }

export function inTextSafeZone(xPct: number, yPct: number): boolean {
  return xPct >= TEXT_SAFE.x0 && xPct <= TEXT_SAFE.x1 && yPct >= TEXT_SAFE.y0 && yPct <= TEXT_SAFE.y1
}

/** 落点半径内的点，按距离排序——涟漪由近及远扫过 */
export function starsNear(
  stars: readonly { id: number; x: number; y: number }[],
  xPct: number,
  yPct: number,
  radiusPct: number,
): { id: number; distance: number }[] {
  return stars
    .map((s) => ({ id: s.id, distance: Math.hypot(s.x - xPct, s.y - yPct) }))
    .filter((s) => s.distance <= radiusPct)
    .sort((a, b) => a.distance - b.distance)
}

interface ConstellationProps {
  onPoke?: () => void
}

interface Ripple {
  x: number
  y: number
  born: number
}

const DOT_RADIUS = 1.3
/** 涟漪：从落点向外扩一圈，扫过的点临时提亮 */
const RIPPLE_DURATION = 620
const RIPPLE_MAX_RADIUS = 150
/**
 * 波前经过时点的目标不透明度。
 * 涟漪必须把任意位置的点提到「一眼看得见」，而不是在原点的基础上加一点：
 * 左下角的点本就只有 0.05，相对加亮后仍然像没反应。
 */
const RIPPLE_TARGET_ALPHA = 0.62

/**
 * 空状态星点层：Canvas 逐帧绘制。
 *
 * 不用 DOM + CSS 关键帧的原因：近千个元素各自跑动画，点击时整层重排，
 * 连续快点会积压；Canvas 一帧画完，涟漪与点的亮度在同一时间轴上。
 */
export function Constellation({ onPoke }: ConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dotsRef = useRef<{ x: number; y: number; alpha: number }[]>([])
  const ripplesRef = useRef<Ripple[]>([])
  const rafRef = useRef(0)
  const sizeRef = useRef({ w: 0, h: 0 })
  const reducedRef = useRef(false)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const { w, h } = sizeRef.current
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const now = performance.now()
    const ripples = ripplesRef.current

    for (const dot of dotsRef.current) {
      const { hit, grow } = boostAt(dot, ripples, now)
      // 向可见阈值插值：无论原点多淡，波前扫过都要显出完整的点
      const alpha = dot.alpha + (RIPPLE_TARGET_ALPHA - dot.alpha) * hit
      if (alpha <= 0.004) continue
      ctx.beginPath()
      ctx.arc(dot.x, dot.y, DOT_RADIUS + grow, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(20, 20, 19, ${String(alpha)})`
      ctx.fill()
    }

    for (const ring of ringPaths(ripples, now)) {
      ctx.beginPath()
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(20, 20, 19, ${String(ring.alpha)})`
      ctx.lineWidth = ring.width
      ctx.stroke()
    }
  }, [])

  const tickRef = useRef<() => void>(() => {})
  const tick = useCallback(() => {
    const now = performance.now()
    ripplesRef.current = ripplesRef.current.filter((r) => now - r.born < RIPPLE_DURATION)
    draw()
    if (ripplesRef.current.length > 0) {
      rafRef.current = requestAnimationFrame(() => {
        tickRef.current()
      })
    } else {
      rafRef.current = 0
    }
  }, [draw])
  useEffect(() => {
    tickRef.current = tick
  }, [tick])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return

    const resize = () => {
      const rect = host.getBoundingClientRect()
      const w = Math.max(1, rect.width)
      const h = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${String(w)}px`
      canvas.style.height = `${String(h)}px`
      sizeRef.current = { w, h }
      // 点的坐标按实际像素算，与点击坐标同一坐标系
      dotsRef.current = buildDots(w, h)
      draw()
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    return () => {
      ro.disconnect()
    }
  }, [draw])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedRef.current = mq.matches
    const onChange = () => {
      reducedRef.current = mq.matches
    }
    mq.addEventListener('change', onChange)
    return () => {
      mq.removeEventListener('change', onChange)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const onClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reducedRef.current) return
      const rect = e.currentTarget.getBoundingClientRect()
      const ripple = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        born: performance.now(),
      }
      // 连续快点只留最近两次，避免同心圆叠成一片
      ripplesRef.current = [...ripplesRef.current.slice(-1), ripple]
      onPoke?.()
      if (rafRef.current === 0) rafRef.current = requestAnimationFrame(tick)
    },
    [onPoke, tick],
  )

  return (
    <div className="absolute inset-0 cursor-pointer" onClick={onClick} aria-hidden>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  )
}

/** 所有涟漪的三道环，展开成一维列表交给绘制 */
export function ringPaths(
  ripples: readonly Ripple[],
  now: number,
): { x: number; y: number; radius: number; alpha: number; width: number }[] {
  const out: { x: number; y: number; radius: number; alpha: number; width: number }[] = []
  for (const r of ripples) {
    const t = (now - r.born) / RIPPLE_DURATION
    if (t < 0 || t > 1) continue
    for (let ring = 0; ring < 3; ring += 1) {
      const localT = t - ring * 0.14
      if (localT <= 0 || localT >= 1) continue
      out.push({
        x: r.x,
        y: r.y,
        radius: 4 + localT * RIPPLE_MAX_RADIUS,
        alpha: (1 - localT) * (0.3 - ring * 0.085),
        width: 1.2 - ring * 0.3,
      })
    }
  }
  return out
}

/** 某个点被所有涟漪提亮的程度：波前附近最强，随时间衰减 */
export function boostAt(
  dot: { x: number; y: number },
  ripples: readonly Ripple[],
  now: number,
): { hit: number; grow: number } {
  let hit = 0
  let grow = 0
  for (const r of ripples) {
    const t = (now - r.born) / RIPPLE_DURATION
    if (t < 0 || t > 1) continue
    const radius = 4 + t * RIPPLE_MAX_RADIUS
    const dist = Math.hypot(dot.x - r.x, dot.y - r.y)
    const band = Math.max(0, 1 - Math.abs(dist - radius) / 46)
    const decay = 1 - t
    hit = Math.max(hit, band * decay)
    grow = Math.max(grow, band * decay * 1.5)
  }
  return { hit, grow }
}

/**
 * 按画布像素尺寸生成等距网格点；右上深、朝左下渐淡，文案区留空。
 *
 * 左下角不做硬截断：截断会让「淡」变成「不存在」，点那里连涟漪都提不亮。
 * 改成平滑衰减到基线，网格保持完整，只是几乎看不见。
 */
function buildDots(w: number, h: number): { x: number; y: number; alpha: number }[] {
  const dots: { x: number; y: number; alpha: number }[] = []
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      const nx = (col + 0.5) / GRID_COLS
      const ny = (row + 0.5) / GRID_ROWS
      if (inTextSafeZone(nx * 100, ny * 100)) continue
      const depth = signedDepth(nx, ny) / Math.SQRT2
      const closeness = Math.min(Math.max(depth, 0), 1)
      // 左下基线 0.022：屏幕上几乎不可见，但点确实存在，涟漪扫过时能提亮
      const alpha = 0.022 + closeness ** 1.6 * 0.278
      dots.push({ x: nx * w, y: ny * h, alpha })
    }
  }
  return dots
}
