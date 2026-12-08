import { describe, expect, it } from 'vitest'
import {
  dampingRatio,
  normalizeVelocity,
  projectOffset,
  springEasing,
} from './spring'

const CRITICAL = { stiffness: 300, damping: 2 * Math.sqrt(300), mass: 1 }
const BOUNCY = { stiffness: 300, damping: 14, mass: 1 }

describe('dampingRatio', () => {
  it('临界阻尼为 1', () => {
    expect(dampingRatio(CRITICAL)).toBeCloseTo(1, 6)
  })

  it('阻尼小则欠阻尼，会过冲', () => {
    expect(dampingRatio(BOUNCY)).toBeLessThan(1)
  })
})

describe('springEasing', () => {
  it('终点精确落在 1，元素不会停偏', () => {
    const { easing } = springEasing(CRITICAL)
    const points = easing.slice('linear('.length, -1).split(',').map(Number)
    expect(points.at(-1)).toBe(1)
    expect(points[0]).toBe(0)
  })

  it('欠阻尼会越过 1，临界阻尼不会', () => {
    const overshoot = (c: typeof CRITICAL) => {
      const { easing } = springEasing(c)
      const points = easing.slice('linear('.length, -1).split(',').map(Number)
      return Math.max(...points) > 1.001
    }
    expect(overshoot(BOUNCY)).toBe(true)
    expect(overshoot(CRITICAL)).toBe(false)
  })

  it('时长落在给定区间内', () => {
    const { duration } = springEasing({ stiffness: 5000, damping: 200, mass: 1 })
    expect(duration).toBeGreaterThanOrEqual(120)
    expect(duration).toBeLessThanOrEqual(600)
  })

  it('初速度越大，前段推进越快', () => {
    const slow = springEasing(CRITICAL, 0)
    const fast = springEasing(CRITICAL, 8)
    const first = (easing: string) =>
      Number(easing.slice('linear('.length, -1).split(',')[3])
    expect(first(fast.easing)).toBeGreaterThan(first(slow.easing))
  })
})

describe('projectOffset', () => {
  it('轻扫 40px 但速度快，投影超过阈值', () => {
    expect(projectOffset(40, 0.6)).toBe(148)
  })

  it('慢拖 120px 但速度慢，投影不够', () => {
    expect(projectOffset(120, -0.2)).toBe(84)
  })
})

describe('normalizeVelocity', () => {
  it('剩余距离为 0 时不产生初速度', () => {
    expect(normalizeVelocity(1.2, 0)).toBe(0)
  })

  it('同样的速度，剩余距离越短初速度越大', () => {
    expect(normalizeVelocity(1.2, 50)).toBeGreaterThan(normalizeVelocity(1.2, 200))
  })
})
