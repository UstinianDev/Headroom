import { describe, expect, it } from 'vitest'
import { starsNear, signedDepth } from './Constellation'

const STARS = [
  { id: 0, x: 10, y: 10 },
  { id: 1, x: 20, y: 20 },
  { id: 2, x: 80, y: 80 },
  { id: 3, x: 90, y: 30 },
]

describe('signedDepth', () => {
  it('右上角最深：深度取最大值 √2', () => {
    expect(signedDepth(1, 0)).toBeCloseTo(Math.SQRT2, 6)
  })

  it('左下角最浅：深度为 0', () => {
    expect(signedDepth(0, 1)).toBeCloseTo(0, 6)
  })

  it('沿右上→左下方向单调递减', () => {
    const a = signedDepth(0.9, 0.1)
    const b = signedDepth(0.5, 0.5)
    const c = signedDepth(0.1, 0.9)
    expect(a).toBeGreaterThan(b)
    expect(b).toBeGreaterThan(c)
  })
})

describe('starsNear', () => {
  it('按半径筛出落点周围的点', () => {
    const hits = starsNear(STARS, 15, 15, 10)
    expect(hits.map((h) => h.id).sort()).toEqual([0, 1])
  })

  it('结果按距离升序，涨缩才会由近及远', () => {
    const hits = starsNear(STARS, 10, 10, 20)
    for (let i = 1; i < hits.length; i += 1) {
      expect(hits[i - 1]?.distance ?? 0).toBeLessThanOrEqual(hits[i]?.distance ?? 0)
    }
  })

  it('半径外没有点则返回空，点击不产生波纹', () => {
    expect(starsNear(STARS, 50, 50, 3)).toHaveLength(0)
  })

  it('半径覆盖全图时返回所有点', () => {
    expect(starsNear(STARS, 50, 50, 200)).toHaveLength(STARS.length)
  })
})
