import { useCallback, useEffect, useRef, useState } from 'react'

/** 按住移动超过这个距离才算拖拽，否则视为点击 */
export const DRAG_THRESHOLD = 8

export interface DragState {
  deviceId: string
}

interface DragOptions {
  /** 拖拽投放 */
  onDrop: (deviceId: string) => void
  /** 普通点击选中 */
  onSelect: (deviceId: string) => void
  /** 落点判定：只有落在主界面才算「拖到了那里」 */
  isDropTarget: (x: number, y: number) => boolean
}

/**
 * 指针按住设备行超过 8px 才算拖拽；松手时若指针落在主界面则选中该设备。
 *
 * 跟手坐标写进 ref + rAF 直接改 transform，不走 setState：
 * 每次 pointermove 触发整棵列表重渲染，影像会明显滞后于指针。
 * 只有「开始拖」与「结束拖」两次状态变化进 React。
 */
export function useDragToDetail({ onDrop, onSelect, isDropTarget }: DragOptions) {
  const [drag, setDrag] = useState<DragState | null>(null)
  /** 按住中的行：用于「按下即翘起」，与「已进入拖拽」是两个阶段 */
  const [pressedId, setPressedId] = useState<string | null>(null)
  const ghostRef = useRef<HTMLDivElement | null>(null)
  const start = useRef<{ x: number; y: number; id: string } | null>(null)
  const active = useRef(false)
  const raf = useRef(0)
  const pending = useRef({ x: 0, y: 0 })
  // 拖拽结束后浏览器仍会补发一次 click；它与「点同一台=取消选中」叠加会互相抵消
  const suppressClick = useRef(false)

  useEffect(() => {
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [])

  /** 影像挂载后先把位置钉到当前指针，避免左上角闪一下再飞过来 */
  const pin = useCallback((x: number, y: number) => {
    pending.current = { x, y }
    const el = ghostRef.current
    if (el) {
      el.style.transform = `translate3d(${String(x + 14)}px, ${String(y)}px, 0) translateY(-50%)`
    }
  }, [])

  const flush = useCallback(() => {
    raf.current = 0
    const el = ghostRef.current
    if (!el) return
    el.style.transform = `translate3d(${String(pending.current.x + 14)}px, ${String(
      pending.current.y,
    )}px, 0) translateY(-50%)`
  }, [])

  const onPointerDown = useCallback((e: React.PointerEvent, deviceId: string) => {
    if (e.button !== 0) return
    start.current = { x: e.clientX, y: e.clientY, id: deviceId }
    active.current = false
    setPressedId(deviceId)
    // 按下即捕获：否则指针一离开行元素就收不到后续 move/up，
    // 拖到主界面时事件根本不会回到这里
    e.currentTarget.setPointerCapture(e.pointerId)
  }, [])

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const s = start.current
      if (s === null) return
      const dx = e.clientX - s.x
      const dy = e.clientY - s.y
      if (!active.current) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
        active.current = true
        pin(e.clientX, e.clientY)
        setDrag({ deviceId: s.id })
        // 挂载当帧就把位置钉住，不再多等一帧
        queueMicrotask(() => {
          pin(e.clientX, e.clientY)
        })
        return
      }
      pending.current = { x: e.clientX, y: e.clientY }
      if (raf.current === 0) raf.current = requestAnimationFrame(flush)
    },
    [flush, pin],
  )

  const finish = useCallback(
    (dropped: boolean, x: number, y: number) => {
      const wasDragging = active.current
      const id = start.current?.id ?? null
      start.current = null
      active.current = false
      setPressedId(null)
      if (raf.current) {
        cancelAnimationFrame(raf.current)
        raf.current = 0
      }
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

  /**
   * 行的点击：拖拽刚结束时浏览器补发的这一次属于拖拽的尾巴，吞掉；
   * 其余情况交给 onSelect 处理选中。
   */
  const onClick = useCallback(
    (e: React.MouseEvent, deviceId: string) => {
      if (suppressClick.current) {
        suppressClick.current = false
        e.preventDefault()
        e.stopPropagation()
        return
      }
      onSelect(deviceId)
    },
    [onSelect],
  )

  return {
    drag,
    pressedId,
    ghostRef,
    handler: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onClick },
  }
}

/** 按视口坐标判断是否落在某个元素内，用于投放判定 */
export function isPointInside(el: HTMLElement | null, x: number, y: number): boolean {
  if (!el) return false
  const r = el.getBoundingClientRect()
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
}
