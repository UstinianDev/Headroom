import { describe, expect, it } from 'vitest'
import { applyVisibleOrder, gapFromPointer, moveItem, sameOrder } from './reorder'

const ITEMS = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }]
const ids = (items: readonly { id: string }[]) => items.map((i) => i.id)

describe('moveItem', () => {
  it('放到第一行之前：缝隙 0', () => {
    expect(ids(moveItem(ITEMS, 2, 0))).toEqual(['c', 'a', 'b', 'd'])
  })

  it('放到最后一行之后：缝隙等于长度，收尾也能落', () => {
    expect(ids(moveItem(ITEMS, 0, 4))).toEqual(['b', 'c', 'd', 'a'])
  })

  it('向下拖时缝隙要减一，否则多错一位', () => {
    // b 拖到 c 与 d 之间（缝隙 3），期望 a c b d
    expect(ids(moveItem(ITEMS, 1, 3))).toEqual(['a', 'c', 'b', 'd'])
  })

  it('拖到原位不产生变化', () => {
    expect(ids(moveItem(ITEMS, 2, 2))).toEqual(ITEMS.map((i) => i.id))
    expect(ids(moveItem(ITEMS, 2, 3))).toEqual(ITEMS.map((i) => i.id))
  })

  it('不改动原数组', () => {
    const source = [...ITEMS]
    moveItem(source, 0, 4)
    expect(ids(source)).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('applyVisibleOrder', () => {
  it('可见设备按新顺序填回原槽位，未显示的设备不动', () => {
    // 可见 a c d（b 被筛掉），拖成 d a c → 槽位 0/2/3 依次换成 d a c，b 留在 1
    expect(ids(applyVisibleOrder(ITEMS, ['d', 'a', 'c']))).toEqual(['d', 'b', 'a', 'c'])
  })

  it('可见即全部时等价于直接重排', () => {
    expect(ids(applyVisibleOrder(ITEMS, ['b', 'c', 'd', 'a']))).toEqual(['b', 'c', 'd', 'a'])
  })

  it('未知 id 被忽略，不会插进幽灵条目', () => {
    expect(ids(applyVisibleOrder(ITEMS, ['zzz', 'a']))).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('sameOrder', () => {
  it('顺序一致返回 true', () => {
    expect(sameOrder(ITEMS, [...ITEMS])).toBe(true)
  })

  it('顺序不同返回 false', () => {
    const swapped = [ITEMS[1], ITEMS[0], ITEMS[2], ITEMS[3]].filter(
      (item): item is { id: string } => item !== undefined,
    )
    expect(sameOrder(ITEMS, swapped)).toBe(false)
  })
})

describe('gapFromPointer', () => {
  it('落在行上半 → 插到该行之前', () => {
    expect(gapFromPointer(3, 0.2)).toBe(3)
  })

  it('落在行下半 → 插到该行之后', () => {
    expect(gapFromPointer(3, 0.8)).toBe(4)
  })
})
