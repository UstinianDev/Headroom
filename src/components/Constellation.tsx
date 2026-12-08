import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

interface Star {
  id: number
  /** 百分比坐标：0–100，直接写进 style，区域变化时自动跟随 */
  x: number
  y: number
  /** 统一半径，所有点一样大 */
  r: number
  opacity: number
  delay: number
  duration: number
}

/** 固定种子的伪随机：每次渲染星点位置一致，不会因重渲染而跳动 */
function seeded(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/**
 * 深度：右上角最深，朝左下角依次变浅。
 * 归一化坐标右上角 (1,0)、左下角 (0,1)，取 (nx - ny + 1) / √2：
 * 右上为 √2，左下为 0。
 */
export function signedDepth(nx: number, ny: number): number {
  return (nx - ny + 1) / Math.SQRT2
}

/** 等距网格：横向纵向间距一致，格点位置严格规则。密度偏高 */
const GRID_COLS = 34
const GRID_ROWS = 22
const UNIFORM_RADIUS = 1.7
const PULSE_RADIUS_PCT = 30

function buildStars(): Star[] {
  const rand = seeded(20261209)
  const stars: Star[] = []

  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      // 严格等距：格心位置不带随机偏移，间距处处一致
      const nx = (col + 0.5) / GRID_COLS
      const ny = (row + 0.5) / GRID_ROWS
      const depth = signedDepth(nx, ny)
      // 左下角留出不可见区：深度低于 0.45 的点直接不生成
      if (depth < 0.45) continue
      const closeness = Math.min(Math.max((depth - 0.45) / 0.95, 0), 1)
      stars.push({
        id: stars.length,
        x: nx * 100,
        y: ny * 100,
        r: UNIFORM_RADIUS,
        // 渐变只压透明度：线附近几乎不可见，越往右下越实
        opacity: 0.06 + closeness ** 1.1 * 0.78,
        delay: rand() * 7,
        duration: 6 + rand() * 6,
      })
    }
  }

  return stars
}

/** 落点半径内的点，按距离排序——脉冲从点击处向外扩散 */
export function starsNear(
  stars: readonly Pick<Star, 'id' | 'x' | 'y'>[],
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

/**
 * 空状态环境星点：抖动网格铺满分界线右侧，所有点等大，
 * 渐变压的是透明度而不是尺寸。点击任意位置，落点周围的点依次涨缩。
 */
export function Constellation({ onPoke }: ConstellationProps) {
  const stars = useMemo(() => buildStars(), [])
  const [waves, setWaves] = useState<
    { key: number; hits: { id: number; distance: number }[]; cx: number; cy: number }[]
  >([])
  const timers = useRef<number[]>([])
  const waveSeq = useRef(0)

  useEffect(() => {
    const list = timers.current
    return () => {
      for (const t of list) window.clearTimeout(t)
    }
  }, [])

  const pulse = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const xPct = ((e.clientX - rect.left) / rect.width) * 100
      const yPct = ((e.clientY - rect.top) / rect.height) * 100
      const hits = starsNear(stars, xPct, yPct, PULSE_RADIUS_PCT)
      if (hits.length === 0) return

      waveSeq.current += 1
      const key = waveSeq.current
      setWaves((prev) => [...prev, { key, hits, cx: xPct, cy: yPct }])
      onPoke?.()
      const t = window.setTimeout(() => {
        setWaves((prev) => prev.filter((w) => w.key !== key))
      }, 1100)
      timers.current.push(t)
    },
    [stars, onPoke],
  )

  // 点 → 最近一次脉冲的落点与距离，用于局部推挤
  const waveById = useMemo(() => {
    const map = new Map<number, { cx: number; cy: number; distance: number }>()
    for (const wave of waves) {
      for (const hit of wave.hits) {
        if (!map.has(hit.id)) {
          map.set(hit.id, { cx: wave.cx, cy: wave.cy, distance: hit.distance })
        }
      }
    }
    return map
  }, [waves])

  return (
    <div className="absolute inset-0 cursor-pointer overflow-hidden" onClick={pulse} aria-hidden>
      {/* 深度渐变遮罩：沿分界线法向，线上透明、朝右下方变实 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          // 左下角透明 → 右上角实：45deg 从左下指向右上
          maskImage:
            'linear-gradient(45deg, transparent 4%, rgba(0,0,0,0.35) 42%, rgba(0,0,0,1) 82%)',
          WebkitMaskImage:
            'linear-gradient(45deg, transparent 4%, rgba(0,0,0,0.35) 42%, rgba(0,0,0,1) 82%)',
        }}
      >
        {stars.map((star) => {
          const wave = waveById.get(star.id)
          const pulsing = wave !== undefined
          // 圆周区域内由近及远依次涨缩：越靠圆心涨得越大，边缘几乎不动
          const push = wave ? Math.max(0, 1 - wave.distance / PULSE_RADIUS_PCT) : 0
          const scale = 1 + push * push * 2.6
          return (
            <span
              key={star.id}
              className="absolute block rounded-full bg-ink"
              style={{
                left: `${String(star.x)}%`,
                top: `${String(star.y)}%`,
                width: star.r * 2,
                height: star.r * 2,
                marginLeft: -star.r,
                marginTop: -star.r,
                opacity: star.opacity,
                // 回位也走过渡：直接移除 transform 会瞬跳回原位
                transform: `scale(${String(scale)})`,
                transformOrigin: 'center',
                transition: pulsing
                  ? 'transform 240ms cubic-bezier(0.16,1,0.3,1)'
                  : 'transform 520ms cubic-bezier(0.16,1,0.3,1)',
                // 常驻呼吸只动透明度，尺寸归点击缩放独占，否则两者抢 transform
                animation: `star-breathe ${String(star.duration)}s ease-in-out ${String(
                  star.delay,
                )}s infinite`,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
