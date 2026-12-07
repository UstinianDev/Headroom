import { describe, expect, it } from 'vitest'
import { shouldLeaveEdit } from './editGuard'

describe('shouldLeaveEdit', () => {
  it('编辑中被切到另一台设备 → 退出编辑', () => {
    expect(shouldLeaveEdit('edit', 'dev_01', 'dev_05')).toBe(true)
  })

  it('编辑中取消选中 → 退出编辑', () => {
    expect(shouldLeaveEdit('edit', 'dev_01', null)).toBe(true)
  })

  it('仍在编辑同一台 → 保持编辑', () => {
    expect(shouldLeaveEdit('edit', 'dev_01', 'dev_01')).toBe(false)
  })

  it('查看态与新建态不受影响', () => {
    expect(shouldLeaveEdit('view', null, 'dev_05')).toBe(false)
    expect(shouldLeaveEdit('create', null, 'dev_05')).toBe(false)
  })

  it('未记录编辑目标时不误判', () => {
    expect(shouldLeaveEdit('edit', null, 'dev_05')).toBe(false)
  })
})
