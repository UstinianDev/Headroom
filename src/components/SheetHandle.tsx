import { useCallback, useRef, useState } from 'react'
import { projectOffset } from '@/lib/spring'

interface SheetHandleProps {
  onClose: () => void
  /** 深色面板上用浅色条 */
  onDark?: boolean
  /** 拖拽中的实时位移，用于让面板跟随手指 */
  onDragOffset?: (offset: number) => void
  /** 拖拽状态：true 时父级必须关掉过渡，否则面板会落后手指 */
  onDraggingChange?: (dragging: boolean) => void
}

const CLOSE_DISTANCE = 96

/**
 * 顶部抓手条：按住向下拖，面板跟随手指下移；松手时按「投影位置」决定关不关。
 *
 * 两个关键点：
 * 1. 拖拽期间必须关掉 CSS 过渡。否则面板以 160ms 的滞后追手指，像在拖湿海绵。
 * 2. 松手看的是投影位置（当前位移 + 速度 × 180ms），不是当前位移。
 *    所以快速轻扫 40px 会关，慢慢拖 120px 反而不关——和 iOS 一致。
 */
export function SheetHandle({
  onClose,
  onDark = false,
  onDragOffset,
  onDraggingChange,
}: SheetHandleProps) {
  const [dragging, setDragging] = useState(false)
  const last = useRef(0)
  const velocity = useRef(0)
  const sample = useRef({ y: 0, t: 0 })

  const report = useCallback(
    (on: boolean) => {
      setDragging(on)
      onDraggingChange?.(on)
    },
    [onDraggingChange],
  )

  return (
    <div
      className="flex touch-none select-none justify-center py-3.5"
      onPointerDown={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const startY = e.clientY
        const el = e.currentTarget
        el.setPointerCapture(e.pointerId)
        last.current = 0
        velocity.current = 0
        sample.current = { y: e.clientY, t: performance.now() }
        report(true)

        const move = (ev: PointerEvent) => {
          // 只允许向下拖：向上拖不产生位移，避免面板往上飘
          last.current = Math.max(0, ev.clientY - startY)
          const now = performance.now()
          const dt = now - sample.current.t
          if (dt > 0) {
            // 指数平滑：单帧抖动不该决定松手后的去留
            const v = (ev.clientY - sample.current.y) / dt
            velocity.current = velocity.current * 0.6 + v * 0.4
            sample.current = { y: ev.clientY, t: now }
          }
          onDragOffset?.(last.current)
        }
        const finish = (commit: boolean) => {
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerup', up)
          el.removeEventListener('pointercancel', cancel)
          report(false)
          const projected = projectOffset(last.current, velocity.current)
          onDragOffset?.(0)
          if (commit && projected > CLOSE_DISTANCE) onClose()
        }
        const up = () => {
          finish(true)
        }
        const cancel = () => {
          finish(false)
        }
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerup', up)
        el.addEventListener('pointercancel', cancel)
      }}
    >
      <span
        aria-hidden
        className={`h-1.5 w-11 rounded-full transition-colors duration-120 ${
          dragging ? (onDark ? 'bg-on-dark/70' : 'bg-ink/40') : onDark ? 'bg-on-dark/40' : 'bg-ink/20'
        }`}
      />
      <span className="sr-only">向下拖动关闭</span>
    </div>
  )
}
