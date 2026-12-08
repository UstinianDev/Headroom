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

/**
 * 新建表单不属于任何设备。用户去点了别的设备，说明他想看那台，
 * 此时继续停在空表单上是「点了没反应」。
 */
export function shouldLeaveCreate(mode: DetailMode): boolean {
  return mode === 'create'
}

/**
 * 抽屉关闭请求必须退出所有让面板可见的表单态。
 *
 * 面板可见 = 有选中设备 或 表单处于新建/编辑态。
 * 关闭只清选中时，新建表单（它没有选中设备）会原地弹回：
 * 抓手把位移归零、面板却还开着，看起来就是「拉下去又弹回来」。
 * 编辑态目前靠 select(null) 顺带触发 shouldLeaveEdit，但那是碰巧，不是契约。
 */
export function shouldExitOnClose(mode: DetailMode): boolean {
  return mode !== 'view'
}
