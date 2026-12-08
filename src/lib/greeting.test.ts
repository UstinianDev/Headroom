import { describe, expect, it } from 'vitest'
import { greeting, greetingSlot } from './greeting'

describe('greetingSlot', () => {
  it('按时段划分五个区间', () => {
    expect(greetingSlot(0)).toBe('dawn')
    expect(greetingSlot(4)).toBe('dawn')
    expect(greetingSlot(5)).toBe('morning')
    expect(greetingSlot(8)).toBe('morning')
    expect(greetingSlot(9)).toBe('noon')
    expect(greetingSlot(11)).toBe('noon')
    expect(greetingSlot(12)).toBe('afternoon')
    expect(greetingSlot(17)).toBe('afternoon')
    expect(greetingSlot(18)).toBe('evening')
    expect(greetingSlot(23)).toBe('evening')
  })

  it('边界不重叠：相邻时段不会撞同一个槽', () => {
    expect(greetingSlot(4)).not.toBe(greetingSlot(5))
    expect(greetingSlot(8)).not.toBe(greetingSlot(9))
    expect(greetingSlot(11)).not.toBe(greetingSlot(12))
    expect(greetingSlot(17)).not.toBe(greetingSlot(18))
  })
})

describe('greeting', () => {
  it('文案带称呼并指向设备', () => {
    expect(greeting(14)).toBe('下午好，想看设备吗')
    expect(greeting(2)).toBe('凌晨好，想看设备吗')
  })

  it('零点后仍属于凌晨', () => {
    expect(greeting(0)).toContain('凌晨好')
  })
})
