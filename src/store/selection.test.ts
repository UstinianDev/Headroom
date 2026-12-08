import { describe, expect, it } from 'vitest'
import { nextSelection } from './selection'

describe('nextSelection', () => {
  it('点击已选中的设备 → 取消选中', () => {
    expect(nextSelection('dev_01', 'dev_01')).toBe(null)
  })

  it('点击另一台设备 → 切换过去', () => {
    expect(nextSelection('dev_01', 'dev_05')).toBe('dev_05')
  })

  it('从未选中点第一台 → 选中它', () => {
    expect(nextSelection(null, 'dev_01')).toBe('dev_01')
  })

  it('显式取消 → 保持为空', () => {
    expect(nextSelection('dev_01', null)).toBe(null)
  })

  it('在空选中上再取消 → 仍为空，不抛错', () => {
    expect(nextSelection(null, null)).toBe(null)
  })
})
