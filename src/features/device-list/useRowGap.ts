import { useCallback, useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { gapFromPointer } from '@/lib/reorder'

/** 指针距列表上下边缘多近开始自动滚动 */
const EDGE = 48
const SCROLL_STEP = 14

/**
 * 把指针坐标换算成列表的插入缝隙，并给出缝隙在滚动内容里的像素位置。
 *
 * 位置必须取行的 offsetTop 而不是「下标 × 行高」：列表会滚动、筛选后行数会变，
 * 算出来的固定值一旦和实际滚动偏移错开，插入线就会消失或对不齐。
 * offsetTop 是相对滚动内容的，线画在滚动容器内部就天然跟随滚动。
 */
export function useRowGap(listRef: RefObject<HTMLDivElement | null>) {
  const rowsOf = useCallback((): HTMLElement[] => {
    const list = listRef.current
    if (!list) return []
    return [...list.querySelectorAll<HTMLElement>('[data-gap-index]')]
  }, [listRef])

  const gapAt = useCallback(
    (x: number, y: number): number | null => {
      const list = listRef.current
      if (!list) return null
      const listRect = list.getBoundingClientRect()
      if (x < listRect.left || x > listRect.right) return null
      if (y < listRect.top || y > listRect.bottom) return null

      const rows = rowsOf()
      if (rows.length === 0) return null

      for (const row of rows) {
        const rect = row.getBoundingClientRect()
        if (y >= rect.top && y <= rect.bottom) {
          return gapFromPointer(Number(row.dataset.gapIndex), (y - rect.top) / rect.height)
        }
      }
      // 落在列表底部空白（行没铺满时）：算作收尾
      const last = rows[rows.length - 1]
      if (last && y > last.getBoundingClientRect().bottom) {
        return Number(last.dataset.gapIndex) + 1
      }
      return 0
    },
    [listRef, rowsOf],
  )

  /** 缝隙在滚动内容中的纵向位置；线直接渲染在这个 top 上 */
  const gapTop = useCallback(
    (gap: number): number => {
      const rows = rowsOf()
      const first = rows[0]
      if (!first) return 0
      const target = rows[gap]
      if (target) return target.offsetTop
      const last = rows[rows.length - 1]
      return last ? last.offsetTop + last.offsetHeight : 0
    },
    [rowsOf],
  )

  return { gapAt, gapTop }
}

/**
 * 拖拽时靠近列表上下边缘自动滚动。
 * 用 rAF 持续滚而不是只跟 pointermove：指针停住不动时也要继续滚，
 * 否则「拖到底」这一步必须一直抖鼠标才能完成。
 */
export function useEdgeAutoScroll(listRef: RefObject<HTMLDivElement | null>) {
  const frame = useRef(0)
  const pointerY = useRef<number | null>(null)

  const autoScroll = useCallback(
    (y: number) => {
      pointerY.current = y
      if (frame.current !== 0) return
      const tick = () => {
        const list = listRef.current
        const at = pointerY.current
        if (!list || at === null) {
          frame.current = 0
          return
        }
        const rect = list.getBoundingClientRect()
        if (at < rect.top + EDGE) {
          list.scrollTop -= SCROLL_STEP
        } else if (at > rect.bottom - EDGE) {
          list.scrollTop += SCROLL_STEP
        }
        frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    },
    [listRef],
  )

  const stopAutoScroll = useCallback(() => {
    pointerY.current = null
    if (frame.current) cancelAnimationFrame(frame.current)
    frame.current = 0
  }, [])

  useEffect(() => stopAutoScroll, [stopAutoScroll])

  return { autoScroll, stopAutoScroll }
}
