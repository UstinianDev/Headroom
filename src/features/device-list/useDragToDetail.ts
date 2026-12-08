import { useCallback, useRef, useState } from 'react'

/** 按住移动超过这个距离才算拖拽，否则视为点击 */
export const DRAG_THRESHOLD = 8

export interface DragState {
  deviceId: string
  x: number
  y: number
}

interface DragOptions {
  onDrop: (deviceId: string) => void
  /** 落点判定：只有落在主界面才算「拖到了那里」 */
  isDropTarget: (x: number, y: number) => boolean
}

/**
 * 指针按住设备行超过 8px 才算拖拽；松手时若指针落在主界面则选中该设备。
 * 用 Pointer Events 而不是 HTML5 drag，前者能自定义跟随影像且触屏可用。
 */
export function useDragToDetail({ onDrop, isDropTarget }: DragOptions) {
  const [drag, setDrag] = useState<DragState | null>(null)
  const start = useRef<{ x: number; y: number; id: string } | null>(null)
  const active = useRef(false)
  // 拖拽结束后浏览器仍会补发一次 click；它与「点同一台=取消选中」叠加会互相抵消
  const suppressClick = useRef(false)

  const onPointerDown = useCallback((e: React.PointerEvent, deviceId: string) => {
    if (e.button !== 0) return
    start.current = { x: e.clientX, y: e.clientY, id: deviceId }
    active.current = false
    // 按下即捕获：否则指针一离开行元素就收不到后续 move/up，
    // 拖到主界面时事件根本不会回到这里
    e.currentTarget.setPointerCapture(e.pointerId)
  }, [])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const s = start.current
    if (s === null) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (!active.current) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      active.current = true
    }
    setDrag({ deviceId: s.id, x: e.clientX, y: e.clientY })
  }, [])

  const finish = useCallback(
    (dropped: boolean, x: number, y: number) => {
      const wasDragging = active.current
      const id = start.current?.id ?? null
      start.current = null
      active.current = false
      setDrag(null)
      if (!wasDragging || id === null) return
      suppressClick.current = true
      // 拖出去又松手、或落在列表自己身上，都不算投放
      if (dropped && isDropTarget(x, y)) onDrop(id)
    },
    [onDrop, isDropTarget],
  )

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      finish(true, e.clientX, e.clientY)
    },
    [finish],
  )

  const onPointerCancel = useCallback(
    (e: React.PointerEvent) => {
      finish(false, e.clientX, e.clientY)
    },
    [finish],
  )

  /** 行的点击：拖拽刚结束时这一次点击属于拖拽的尾巴，吞掉 */
  const onClick = useCallback(
    (e: React.MouseEvent, deviceId: string) => {
      if (suppressClick.current) {
        suppressClick.current = false
        e.preventDefault()
        e.stopPropagation()
        return
      }
      onDrop(deviceId)
    },
    [onDrop],
  )

  return {
    drag,
    handler: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onClick },
  }
}

/** 按视口坐标判断是否落在某个元素内，用于投放判定 */
export function isPointInside(el: HTMLElement | null, x: number, y: number): boolean {
  if (!el) return false
  const r = el.getBoundingClientRect()
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
}
