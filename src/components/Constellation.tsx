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
const GRID_COLS = 46
const GRID_ROWS = 30
const UNIFORM_RADIUS = 1.5
const PULSE_RADIUS_PCT = 8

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

function buildStars(): Star[] {
  const rand = seeded(20261209)
  const stars: Star[] = []

  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      // 严格等距：格心位置不带随机偏移，间距处处一致
      const nx = (col + 0.5) / GRID_COLS
      const ny = (row + 0.5) / GRID_ROWS
      // 文案区不撒点
      if (inTextSafeZone(nx * 100, ny * 100)) continue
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
      // 连续快点时直接替换旧波：排队会让后一次点击等前一次播完
      setWaves([{ key, hits, cx: xPct, cy: yPct }])
      onPoke?.()
      const t = window.setTimeout(() => {
        setWaves((prev) => prev.filter((w) => w.key !== key))
      }, 300)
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
      {/* 点击处的圆形光晕：整片区域亮起再消退，不只是点。
          外层遮罩把文案区挖空，光晕无论多大都不会压到字上 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            'linear-gradient(black 0 0), linear-gradient(black 0 0)',
          maskSize: `100% 100%, ${String(TEXT_SAFE.x1 - TEXT_SAFE.x0)}% ${String(
            TEXT_SAFE.y1 - TEXT_SAFE.y0,
          )}%`,
          maskPosition: `0 0, ${String(TEXT_SAFE.x0)}% ${String(TEXT_SAFE.y0)}%`,
          maskComposite: 'exclude',
          WebkitMaskImage: 'linear-gradient(black 0 0), linear-gradient(black 0 0)',
          WebkitMaskSize: `100% 100%, ${String(TEXT_SAFE.x1 - TEXT_SAFE.x0)}% ${String(
            TEXT_SAFE.y1 - TEXT_SAFE.y0,
          )}%`,
          WebkitMaskPosition: `0 0, ${String(TEXT_SAFE.x0)}% ${String(TEXT_SAFE.y0)}%`,
          WebkitMaskComposite: 'xor',
        }}
      >
      {waves.map((wave) => (
        <span
          key={wave.key}
          className="pointer-events-none absolute rounded-full"
          style={{
            left: `${String(wave.cx)}%`,
            top: `${String(wave.cy)}%`,
            width: `${String(PULSE_RADIUS_PCT * 2)}%`,
            height: `${String(PULSE_RADIUS_PCT * 2 * 0.75)}%`,
            marginLeft: `${String(-PULSE_RADIUS_PCT)}%`,
            marginTop: `${String(-PULSE_RADIUS_PCT * 0.75)}%`,
            background:
              'radial-gradient(circle, rgba(20,20,19,0.16) 0%, rgba(20,20,19,0.08) 45%, transparent 72%)',
            animation: 'constellation-glow 130ms ease-out 1 forwards',
          }}
        />
      ))}
      </div>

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
          // 星光式：被推开一点再弹回。方向由落点指向该点，近处推得多
          const dirX = wave ? (star.x - wave.cx) / Math.max(wave.distance, 0.001) : 0
          const dirY = wave ? (star.y - wave.cy) / Math.max(wave.distance, 0.001) : 0
          const shift = push * push * 5
          const offsetX = dirX * shift
          const offsetY = dirY * shift
          const scale = 1 + push * push * 1.3
          const brightness = pulsing ? Math.min(1, star.opacity + push * 0.85) : star.opacity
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
                opacity: brightness,
                // 位移与缩放交给关键帧，transition 只做兜底
                ['--dx' as string]: `${String(offsetX)}px`,
                ['--dy' as string]: `${String(offsetY)}px`,
                ['--sc' as string]: String(scale),
                transform: pulsing
                  ? undefined
                  : `translate(0px, 0px) scale(1)`,
                transformOrigin: 'center',
                transition: 'opacity 90ms ease-out',
                // 点击时播一次回弹关键帧；否则走常驻呼吸
                animation: pulsing
                  ? `star-spring 260ms cubic-bezier(0.22,1.4,0.36,1) ${String(
                      Math.round(push * 40),
                    )}ms 1 both`
                  : `star-breathe ${String(star.duration)}s ease-in-out ${String(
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
