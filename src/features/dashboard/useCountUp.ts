import { useEffect, useRef, useState } from 'react'

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * 数字从 0 走到目标值。只在第一次真正显示时播放，
 * 后续数据变化直接跳到位——重复计数是装饰性动效。
 */
export function useCountUp(target: number, durationMs = 700): number {
  const [value, setValue] = useState(target)
  const played = useRef(false)

  useEffect(() => {
    if (played.current || prefersReducedMotion()) {
      setValue(target)
      return
    }
    played.current = true
    const start = performance.now()
    let raf = 0
    const step = (t: number) => {
      const p = Math.min((t - start) / durationMs, 1)
      const eased = 1 - (1 - p) ** 3
      setValue(Math.round(eased * target))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
    }
  }, [target, durationMs])

  return value
}
