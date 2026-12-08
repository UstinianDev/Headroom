export type SelectionAction = 'same' | 'different' | 'none'

export function classifySelection(
  selectedId: string | null,
  nextId: string | null,
): SelectionAction {
  if (nextId === null) return 'none'
  return nextId === selectedId ? 'same' : 'different'
}

/**
 * 点击已选中的设备即取消选中。列表类界面的通用手势，
 * 也让空状态可以靠「再点一次」回来。
 */
export function nextSelection(
  selectedId: string | null,
  nextId: string | null,
): string | null {
  return classifySelection(selectedId, nextId) === 'same' ? null : nextId
}
