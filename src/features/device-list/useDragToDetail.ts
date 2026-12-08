import { useCallback, useEffect, useRef, useState } from 'react'

/** 按住移动超过这个距离才算拖拽，否则视为点击 */
export const DRAG_THRESHOLD = 8

export interface DragState {
  deviceId: string
}

/** 拖拽的落点语义：主界面 = 打开详情，侧栏行间 = 重排顺序 */
export type DropIntent = { kind: 'detail' } | { kind: 'reorder'; gap: number }

interface DragOptions {
  /** 普通点击选中 */
  onSelect: (deviceId: string) => void
  /** 松手：由落点决定语义 */
  onDrop: (deviceId: string, intent: DropIntent) => void
  /** 主界面投放判定 */
  isDetailTarget: (x: number, y: number) => boolean
  /** 指针在列表上的行间缝隙；不在列表内返回 null */
  gapAt: (x: number, y: number) => number | null
  /** 拖到列表上下边缘时自动滚动，否则长列表的后半段根本拖不到 */
  autoScroll?: (y: number) => void
}

/**
 * 指针按住设备行超过 8px 才算拖拽。
 *
 * 跟手坐标写进 ref + rAF 直接改 transform，不走 setState：
 * 每次 pointermove 触发整棵列表重渲染，影像会明显滞后于指针。
 * 只有「开始拖」与「结束拖」两次状态变化进 React。
 *
 * 拖拽期间不加任何 CSS 过渡——拖拽要瞬间到位，过渡只会让人感觉慢半拍。
 */
export function useDragToDetail({ onSelect, onDrop, isDetailTarget, gapAt, autoScroll }: DragOptions) {
  const [drag, setDrag] = useState<DragState | null>(null)
  /** 按住中的行：用于「按下即翘起」，与「已进入拖拽」是两个阶段 */
  const [pressedId, setPressedId] = useState<string | null>(null)
  /** 拖拽中的插入缝隙；null 表示当前落点不产生重排 */
  const [dragGap, setDragGap] = useState<number | null>(null)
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
      setDragGap(gapAt(e.clientX, e.clientY))
      autoScroll?.(e.clientY)
    },
    [flush, pin, gapAt, autoScroll],
  )

  const finish = useCallback(
    (dropped: boolean, x: number, y: number) => {
      const wasDragging = active.current
      const id = start.current?.id ?? null
      start.current = null
      active.current = false
      setPressedId(null)
      setDragGap(null)
      if (raf.current) {
        cancelAnimationFrame(raf.current)
        raf.current = 0
      }
      setDrag(null)
      if (!wasDragging || id === null) return
      suppressClick.current = true
      if (!dropped) return
      // 侧栏行间优先：它比主界面更精确，也避免侧栏右边缘与详情区交界处误开详情
      const gap = gapAt(x, y)
      if (gap !== null) {
        onDrop(id, { kind: 'reorder', gap })
        return
      }
      if (isDetailTarget(x, y)) onDrop(id, { kind: 'detail' })
    },
    [gapAt, isDetailTarget, onDrop],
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
    dragGap,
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
