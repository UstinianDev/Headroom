import { describe, expect, it } from 'vitest'
import { validateDraft } from './validateDraft'
import { filledOrDefault, initialDraft } from './draftDefaults'

const CODES = ['HR-CAM-014', 'HR-LAP-001']

describe('validateDraft', () => {
  it('编号为空时拒绝，并给出可照抄的示例', () => {
    const errors = validateDraft({ code: '  ', name: '相机', price: '1' }, CODES, undefined)
    expect(errors.code).toContain('HR-CAM-020')
  })

  it('编号重复时拒绝，大小写不敏感', () => {
    const errors = validateDraft({ code: 'hr-cam-014', name: '相机', price: '1' }, CODES, undefined)
    expect(errors.code).toBeDefined()
  })

  it('编辑自己时不算重复', () => {
    const errors = validateDraft({ code: 'HR-CAM-014', name: '相机', price: '1' }, CODES, 'HR-CAM-014')
    expect(errors.code).toBeUndefined()
  })

  it('名字为空时拒绝', () => {
    const errors = validateDraft({ code: 'HR-NEW-1', name: '', price: '1' }, CODES, undefined)
    expect(errors.name).toBeDefined()
  })

  it('价格非数字或负数时拒绝', () => {
    expect(validateDraft({ code: 'HR-N-1', name: 'x', price: 'abc' }, CODES, undefined).price).toBeDefined()
    expect(validateDraft({ code: 'HR-N-1', name: 'x', price: '-1' }, CODES, undefined).price).toBeDefined()
  })

  it('价格填 0 是合法的（捐赠或自筹设备）', () => {
    expect(validateDraft({ code: 'HR-N-1', name: 'x', price: '0' }, CODES, undefined).price).toBeUndefined()
  })

  it('全部合法时返回空对象', () => {
    expect(validateDraft({ code: 'HR-N-1', name: 'x', price: '100' }, CODES, undefined)).toEqual({})
  })
})

describe('draftDefaults', () => {
  it('空字段有兜底值，不把「未填」当错误', () => {
    expect(filledOrDefault('  ', '未指派')).toBe('未指派')
    expect(filledOrDefault(' 陈默 ', '未指派')).toBe('陈默')
  })

  it('新建草稿有默认类别与状态', () => {
    const draft = initialDraft(null)
    expect(draft.category).toBe('camera')
    expect(draft.status).toBe('available')
    expect(draft.code).toBe('')
  })
})
