import { useSyncExternalStore } from 'react'

/**
 * 全应用共用一个「当前时刻」，每分钟走一格。
 * 组件里直接调用 Date.now() 会让渲染不纯，逾期判断也会在同一帧内漂移。
 */
let now = Date.now()
const subscribers = new Set<() => void>()

function tick(): void {
  const next = Date.now()
  if (next - now < 60_000) return
  now = next
  for (const fn of subscribers) fn()
}

let timer: number | null = null

function subscribe(fn: () => void): () => void {
  subscribers.add(fn)
  if (timer === null) timer = window.setInterval(tick, 30_000)
  return () => {
    subscribers.delete(fn)
    if (subscribers.size === 0 && timer !== null) {
      window.clearInterval(timer)
      timer = null
    }
  }
}

function getSnapshot(): number {
  return now
}

export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
