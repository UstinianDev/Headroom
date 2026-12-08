import { useCallback, useEffect, useRef, useState } from 'react'

interface SplitHandleProps {
  /** 当前面板宽度（px），只在拖拽结束与键盘调整时回写 */
  width: number
  /** 拖拽过程直写 CSS 变量的容器 */
  targetRef: React.RefObject<HTMLElement | null>
  /** 容器上代表这一栏宽度的变量名 */
  cssVar: '--list-w' | '--dash-w'
  onCommit: (width: number) => void
  min: number
  max: number
  /** 双击复位到的默认宽度 */
  defaultWidth: number
  /** 拖拽方向：面板在把手左边时向右拖变宽 */
  side: 'left' | 'right'
  label: string
  /** 拖拽中：给被调整的那一侧盖一层玻璃，提示「这块正在变」 */
  onDraggingChange: (dragging: boolean) => void
  /** 与所控制的面板同档：面板在 xl 才出现时，把手也不该提前露出 */
  visibleFrom?: 'lg' | 'xl'
}

/**
 * 分屏拖拽条。
 *
 * 抖动根因有两条，缺一不可地修掉：
 * 1. 用 movementX 累加 —— 把手自己会随面板移动，指针相对把手的位置每帧都变，
 *    位移被反复放大。改成「按下时的指针 X + 按下时的宽度」算绝对位移。
 * 2. 每次 pointermove 都 setState —— 整棵工作台重渲染，滚动与阴影都在重排。
 *    拖拽期间只写 CSS 变量改布局，松手才提交一次状态。
 *
 * Esc 回正上一次拖拽前的宽度；双击回到默认宽度。
 */
export function SplitHandle({
  width,
  targetRef,
  cssVar,
  onCommit,
  min,
  max,
  defaultWidth,
  side,
  label,
  onDraggingChange,
  visibleFrom = 'lg',
}: SplitHandleProps) {
  const [dragging, setDragging] = useState(false)
  const before = useRef(width)
  const latest = useRef(width)
  const origin = useRef({ x: 0, width: 0 })
  const frame = useRef(0)
  const next = useRef(width)

  useEffect(() => {
    latest.current = width
  }, [width])

  useEffect(
    () => () => {
      if (frame.current) cancelAnimationFrame(frame.current)
    },
    [],
  )

  const clamp = useCallback((value: number) => Math.min(max, Math.max(min, value)), [max, min])

  /** 拖拽期间直接写变量：不经过 React，布局一帧内跟上指针 */
  const paint = (value: number) => {
    targetRef.current?.style.setProperty(cssVar, `${String(value)}px`)
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    before.current = latest.current
    origin.current = { x: e.clientX, width: latest.current }
    next.current = latest.current
    setDragging(true)
    onDraggingChange(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    const dx = e.clientX - origin.current.x
    next.current = clamp(origin.current.width + (side === 'left' ? dx : -dx))
    if (frame.current) return
    // 一帧只写一次：pointermove 频率高于刷新率，多余写入会让面板抖
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      paint(next.current)
    })
  }

  const stop = () => {
    if (!dragging) return
    if (frame.current) cancelAnimationFrame(frame.current)
    frame.current = 0
    paint(next.current)
    latest.current = next.current
    setDragging(false)
    onDraggingChange(false)
    onCommit(next.current)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      onCommit(before.current)
      return
    }
    // 键盘也能调：左右箭头各 16px，Shift 加速，Home 回默认
    const step = e.shiftKey ? 64 : 16
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      onCommit(clamp(latest.current + (side === 'left' ? -step : step)))
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      onCommit(clamp(latest.current + (side === 'left' ? step : -step)))
    } else if (e.key === 'Home') {
      e.preventDefault()
      onCommit(defaultWidth)
    }
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      onDoubleClick={() => {
        onCommit(defaultWidth)
      }}
      onKeyDown={onKeyDown}
      className={`group relative z-20 hidden w-3 shrink-0 cursor-col-resize touch-none select-none outline-none ${
        visibleFrom === 'xl' ? 'xl:block' : 'lg:block'
      }`}
    >
      {/* 可见线：平时发丝级，悬停/拖拽才亮起来 */}
      <span
        aria-hidden
        className={`absolute inset-y-0 left-1/2 -translate-x-1/2 transition-[background-color,width] duration-150 ${
          dragging ? 'w-0.5 bg-primary' : 'w-px bg-hairline group-hover:w-0.5 group-hover:bg-primary/60'
        }`}
      />
      {/* 抓握点：热区中心放三颗点，说明「这里能抓」 */}
      <span
        aria-hidden
        className={`absolute left-1/2 top-1/2 flex h-10 w-3.5 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-[3px] rounded-full bg-surface shadow-[0_2px_8px_rgba(20,20,19,0.12)] transition-opacity duration-160 ${
          dragging
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
        }`}
      >
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-[2px] rounded-full bg-primary" />
        ))}
      </span>
    </div>
  )
}
