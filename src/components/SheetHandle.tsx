interface SheetHandleProps {
  onClose: () => void
  /** 深色面板上用浅色条，否则 20% 的墨色会完全看不见 */
  onDark?: boolean
}

const CLOSE_DISTANCE = 72

/**
 * 顶部抓手条：按住向下拖即关闭。
 *
 * 抓手自己吞掉指针事件（touch-action: none + preventDefault），
 * 否则拖动会冒泡给背景/面板滚动容器，表现为「拖不动滑动条，反而滚了主界面」。
 * 也不做「必须先滚到顶部」的前置条件——抓手本身就是关闭入口，不该有别的门槛。
 */
export function SheetHandle({ onClose, onDark = false }: SheetHandleProps) {
  return (
    <div
      className="flex touch-none select-none justify-center py-3"
      onPointerDown={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const startY = e.clientY
        const el = e.currentTarget
        el.setPointerCapture(e.pointerId)

        const move = (ev: PointerEvent) => {
          if (ev.clientY - startY > CLOSE_DISTANCE) {
            el.removeEventListener('pointermove', move)
            el.removeEventListener('pointerup', up)
            el.removeEventListener('pointercancel', up)
            onClose()
          }
        }
        const up = () => {
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerup', up)
          el.removeEventListener('pointercancel', up)
        }
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerup', up)
        el.addEventListener('pointercancel', up)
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
