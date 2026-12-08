interface SheetHandleProps {
  onClose: () => void
  /** 面板内滚动是否在顶部：不在顶部时下滑归内容滚动，避免误关 */
  atTop: boolean
  /** 深色面板上用浅色条，否则 20% 的墨色会完全看不见 */
  onDark?: boolean
}

const CLOSE_DISTANCE = 80
const CLOSE_VELOCITY = 0.6

/**
 * 顶部抓手条：拖动下滑关闭。条本身只有 40×4，点它不关闭——
 * 这是移动端的视觉惯例，替代右上角那颗小按钮。
 */
export function SheetHandle({ onClose, atTop, onDark = false }: SheetHandleProps) {
  return (
    <div
      className="flex justify-center py-2.5"
      onPointerDown={(e) => {
        if (!atTop) return
        const startY = e.clientY
        const startT = performance.now()
        const el = e.currentTarget
        el.setPointerCapture(e.pointerId)

        const move = (ev: PointerEvent) => {
          const dy = ev.clientY - startY
          const dt = Math.max(performance.now() - startT, 1)
          const velocity = dy / dt
          if (dy > CLOSE_DISTANCE || (dy > 24 && velocity > CLOSE_VELOCITY)) {
            el.removeEventListener('pointermove', move)
            el.removeEventListener('pointerup', up)
            onClose()
          }
        }
        const up = () => {
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerup', up)
        }
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerup', up)
      }}
    >
      <span
        aria-hidden
        className={`h-1 w-10 rounded-full transition-colors duration-120 ${
          onDark ? 'bg-on-dark/35' : 'bg-ink/20'
        }`}
      />
      <span className="sr-only">下滑关闭</span>
    </div>
  )
}
