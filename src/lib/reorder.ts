/**
 * 拖拽重排的落点语义。
 *
 * 插入位是一个「缝隙」下标，取值 0..n：
 * 0 表示放到第一行之前，n 表示放到最后一行之后（收尾也能放）。
 */
export function gapFromPointer(rowIndex: number, ratio: number): number {
  return ratio > 0.5 ? rowIndex + 1 : rowIndex
}

/**
 * 把 from 位置的元素挪到缝隙 gap（0..n）。
 * 向下拖时目标元素会先被抽走，所以 gap > from 要减一，否则稳定多错一位。
 */
export function moveItem<T>(items: readonly T[], from: number, gap: number): T[] {
  const next = [...items]
  const [moved] = next.splice(from, 1)
  if (moved === undefined) return next
  next.splice(gap > from ? gap - 1 : gap, 0, moved)
  return next
}

/**
 * 把「当前可见顺序」写回全量数组。
 *
 * 列表可能正按「最近借用」排序，可见顺序与 devices 数组顺序并不一致。
 * 直接对数组做插入会把用户没看见的设备也一起搅乱。
 * 所以只替换可见设备占据的那些槽位：可见设备按新顺序依次填回原位，
 * 未显示的设备一个都不动。
 */
export function applyVisibleOrder<T extends { id: string }>(
  all: readonly T[],
  orderedVisibleIds: readonly string[],
): T[] {
  const visible = new Set(orderedVisibleIds)
  const byId = new Map(all.map((item) => [item.id, item]))
  const queue = orderedVisibleIds
    .map((id) => byId.get(id))
    .filter((item): item is T => item !== undefined)
  let k = 0
  return all.map((item) => {
    if (!visible.has(item.id)) return item
    const replacement = queue[k]
    k += 1
    return replacement ?? item
  })
}

/** 顺序是否与原来完全一致：拖回原位不值得一次 240–480ms 的写入 */
export function sameOrder<T extends { id: string }>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, i) => item.id === b[i]?.id)
}
