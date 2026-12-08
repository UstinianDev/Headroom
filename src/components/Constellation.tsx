import { useEffect, useMemo, useRef, useState } from 'react'

interface Star {
  id: number
  /** 百分比坐标：0–100，直接写进 style，区域变化时自动跟随 */
  x: number
  y: number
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

const STAR_COUNT = 120

/** 分界线 x + y = 1 的法向距离（归一化坐标，正值在线的右下方） */
export function signedDepth(nx: number, ny: number): number {
  return (nx + ny - 1) / Math.SQRT2
}

function buildStars(): Star[] {
  const rand = seeded(20261209)
  const stars: Star[] = []
  let attempts = 0

  while (stars.length < STAR_COUNT && attempts < STAR_COUNT * 40) {
    attempts += 1
    const nx = rand()
    const ny = rand()
    const depth = signedDepth(nx, ny)
    // 只保留分界线右侧；边界留 2% 的模糊地带，避免出现一条硬边
    if (depth < -0.02) continue
    const closeness = Math.min(Math.max(depth / 0.7, 0), 1)
    const weight = closeness ** 1.6
    stars.push({
      id: stars.length,
      x: nx * 100,
      y: ny * 100,
      // 点要小：边界 0.8px，最深处也就 4.2px
      r: 0.9 + weight * 3.6 + rand() * 0.8,
      // 靠近分界线几乎透明，远离它（朝左下）才实
      opacity: 0.03 + weight * 0.85,
      delay: rand() * 6,
      duration: 5 + rand() * 5,
    })
  }

  return stars.sort((a, b) => a.opacity - b.opacity)
}

interface ConstellationProps {
  onPoke?: () => void
}

/**
 * 空状态环境星点：铺满分界线右侧，越靠近左上→右下对角线越浅，
 * 左侧几乎不可见。用百分比定位的 div 而不是 SVG ——
 * SVG 在非等比缩放下会把圆拉成椭圆。
 */
export function Constellation({ onPoke }: ConstellationProps) {
  const stars = useMemo(() => buildStars(), [])
  const [poked, setPoked] = useState<Set<number>>(new Set())
  const timers = useRef<number[]>([])

  useEffect(() => {
    const list = timers.current
    return () => {
      for (const t of list) window.clearTimeout(t)
    }
  }, [])

  const poke = (id: number) => {
    setPoked((prev) => new Set(prev).add(id))
    onPoke?.()
    const t = window.setTimeout(() => {
      setPoked((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }, 2400)
    timers.current.push(t)
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* 深度渐变遮罩：沿分界线法向，线上透明、右下最实 */}
      <div
        className="absolute inset-0"
        style={{
          // 分界线是 x+y=1（左上→右下）。沿它的反法向 (1,1) 的反方向，
          // 也就是朝左下 225°，点才越深：所以渐变从右下角往左上角走。
          maskImage:
            'linear-gradient(225deg, transparent 6%, rgba(0,0,0,0.3) 34%, rgba(0,0,0,1) 78%)',
          WebkitMaskImage:
            'linear-gradient(225deg, transparent 6%, rgba(0,0,0,0.3) 34%, rgba(0,0,0,1) 78%)',
        }}
      >
        {stars.map((star) => {
          const isPoked = poked.has(star.id)
          const size = isPoked ? star.r * 2.4 : star.r
          return (
            <span
              key={star.id}
              className="pointer-events-auto absolute block cursor-pointer rounded-full bg-ink"
              style={{
                left: `${String(star.x)}%`,
                top: `${String(star.y)}%`,
                width: size * 2,
                height: size * 2,
                marginLeft: -size,
                marginTop: -size,
                opacity: isPoked ? Math.min(star.opacity + 0.3, 0.9) : star.opacity,
                transition: 'width 420ms cubic-bezier(0.16,1,0.3,1), height 420ms cubic-bezier(0.16,1,0.3,1), opacity 420ms ease-out',
                animation: `star-breathe ${String(star.duration)}s ease-in-out ${String(
                  star.delay,
                )}s infinite`,
              }}
              onClick={() => {
                poke(star.id)
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
