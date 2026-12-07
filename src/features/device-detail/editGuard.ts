export type DetailMode = 'view' | 'edit' | 'create'

/**
 * 编辑中换了选中设备时必须退出编辑，否则保存会把改动写到另一台设备上。
 * 抽成纯函数是为了让这条规则可被测试钉住。
 */
export function shouldLeaveEdit(
  mode: DetailMode,
  editingId: string | null,
  selectedId: string | null,
): boolean {
  return mode === 'edit' && editingId !== null && editingId !== selectedId
}
