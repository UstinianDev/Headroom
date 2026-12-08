import { useEffect, useMemo, useRef, useState } from 'react'

interface Star {
  id: number
  x: number
  y: number
  r: number
  opacity: number
  /** 呼吸相位错开，避免整片同时涨缩 */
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

const STAR_COUNT = 56

function buildStars(): Star[] {
  const rand = seeded(20261209)
  return Array.from({ length: STAR_COUNT }, (_, i) => {
    const progress = rand()
    const jitter = (rand() - 0.5) * 0.22
    const band = Math.min(Math.max(progress + jitter, 0), 1)
    // 只铺在右侧 58%–98% 的竖向条带里，左侧留给文案
    const x = 560 + band * 400 + (rand() - 0.5) * 52
    // 沿左侧→右下的对角走向：越靠右越往下，形成斜带
    const y = 80 + band * 860 + (rand() - 0.5) * 70
    return {
      id: i,
      x,
      y,
      r: 3 + band * 13 + rand() * 4,
      opacity: 0.04 + band * band * 0.55,
      delay: rand() * 6,
      duration: 5 + rand() * 5,
    }
  }).sort((a, b) => a.opacity - b.opacity)
}

interface ConstellationProps {
  /** 点击某点后它在原地呼吸几次，作为可交互的确认 */
  onPoke?: () => void
}

/**
 * 空状态环境的对角星带：左上几乎不可见，向右下逐渐清晰。
 * 静态时是纹理，指针经过与点击才有呼吸——不做满屏乱跳的装饰动效。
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
    <svg
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 1000 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="constellation-mask" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="0" />
          <stop offset="62%" stopColor="white" stopOpacity="0.55" />
          <stop offset="100%" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id="constellation-fade">
          <rect x="0" y="0" width="1000" height="1000" fill="url(#constellation-mask)" />
        </mask>
      </defs>

      <g mask="url(#constellation-fade)">
      {stars.map((star) => {
        const isPoked = poked.has(star.id)
        return (
          <g key={star.id}>
            {/* 呼吸：以自身半径为中心缓慢涨缩，点击时加快加深 */}
            <circle
              cx={star.x}
              cy={star.y}
              r={isPoked ? star.r * 2.6 : star.r}
              fill="#141413"
              opacity={isPoked ? Math.min(star.opacity + 0.35, 0.95) : star.opacity}
              style={{
                transition: 'r 420ms cubic-bezier(0.16,1,0.3,1), opacity 420ms ease-out',
                animation: `star-breathe ${String(star.duration)}s ease-in-out ${String(
                  star.delay,
                )}s infinite`,
                transformBox: 'fill-box',
                transformOrigin: 'center',
              }}
            />
            {/* 点击热区：不可见的更大圆，保证好点 */}
            <circle
              cx={star.x}
              cy={star.y}
              r={26}
              fill="transparent"
              className="pointer-events-auto cursor-pointer"
              onClick={() => {
                poke(star.id)
              }}
            >
              <title>点一下</title>
            </circle>
          </g>
        )
      })}
      </g>
    </svg>
  )
}
