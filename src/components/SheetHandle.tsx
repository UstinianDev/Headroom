interface SheetHandleProps {
  onClose: () => void
  /** 深色面板上用浅色条 */
  onDark?: boolean
  /** 拖拽中的实时位移，用于让面板跟随手指 */
  onDragOffset?: (offset: number) => void
}

const CLOSE_DISTANCE = 96

/**
 * 顶部抓手条：按住向下拖，面板跟随手指下移；松手时超过阈值就关闭，否则弹回。
 *
 * 关键点：拖拽过程中把位移交给父级（onDragOffset），面板才有跟手感。
 * 只在超过阈值那一刻决定关不关，而不是一拖就关。
 */
export function SheetHandle({ onClose, onDark = false, onDragOffset }: SheetHandleProps) {
  return (
    <div
      className="flex touch-none select-none justify-center py-3"
      onPointerDown={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const startY = e.clientY
        const el = e.currentTarget
        el.setPointerCapture(e.pointerId)
        let last = 0

        const move = (ev: PointerEvent) => {
          // 只允许向下拖：向上拖不产生位移，避免面板往上飘
          last = Math.max(0, ev.clientY - startY)
          onDragOffset?.(last)
        }
        const finish = (commit: boolean) => {
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerup', up)
          el.removeEventListener('pointercancel', cancel)
          onDragOffset?.(0)
          if (commit && last > CLOSE_DISTANCE) onClose()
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
        className={`h-1 w-10 rounded-full ${onDark ? 'bg-on-dark/40' : 'bg-ink/25'}`}
      />
      <span className="sr-only">向下拖动关闭</span>
    </div>
  )
}
