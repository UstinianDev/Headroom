export interface DraftInput {
  code: string
  name: string
  price: string
}

export interface DraftErrors {
  code?: string
  name?: string
  price?: string
}

/**
 * 校验只看三个字段：编号必须唯一、名字不能空、价格必须是数。
 * 其余字段都有兜底默认值，不阻塞保存。
 */
export function validateDraft(
  input: DraftInput,
  existingCodes: readonly string[],
  currentCode: string | undefined,
): DraftErrors {
  const errors: DraftErrors = {}

  const code = input.code.trim()
  if (code.length === 0) {
    errors.code = '资产编号不能为空，比如 HR-CAM-020'
  } else {
    const clash = existingCodes.some(
      (c) => c !== currentCode && c.toLowerCase() === code.toLowerCase(),
    )
    if (clash) errors.code = '这台编号已经有人用了，换一个'
  }

  if (input.name.trim().length === 0) {
    errors.name = '写个名字，方便在列表里认出来'
  }

  const price = Number(input.price)
  if (input.price.trim().length === 0 || Number.isNaN(price) || price < 0) {
    errors.price = '价格填个数字，没有成本就填 0'
  }

  return errors
}
