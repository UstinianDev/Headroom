import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

export interface PopoverOption<T extends string> {
  value: T
  label: string
}

interface PopoverProps<T extends string> {
  label: string
  value: T
  options: PopoverOption<T>[]
  onChange: (value: T) => void
  /** 面板宽度；默认跟按钮同宽 */
  panelWidth?: number
  className?: string
}

/**
 * 自研下拉。原生 <select> 的展开层由系统绘制，无法跟随设计系统，
 * 质感提升那一节要求的「微对比分层 + 40px 热区」在原生控件上做不到。
 *
 * 定位用 fixed + 按钮矩形：侧栏与抽屉都是 overflow 容器，
 * absolute 面板会被裁掉。按钮在下半屏时向上弹，避免面板出视口。
 */
export function Popover<T extends string>({
  label,
  value,
  options,
  onChange,
  panelWidth,
  className = '',
}: PopoverProps<T>) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ x: 0, y: 0, up: false })
  const btnRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const current = options.find((o) => o.value === value)

  const place = () => {
    const rect = btnRef.current?.getBoundingClientRect()
    if (!rect) return
    const panelH = Math.min(options.length * 36 + 8, 264)
    const up = rect.bottom + panelH + 8 > window.innerHeight
    setPos({
      x: rect.left,
      y: up ? rect.top - 6 : rect.bottom + 6,
      up,
    })
  }

  const toggle = () => {
    if (!open) place()
    setOpen((v) => !v)
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target
      if (!(t instanceof Node)) return
      if (btnRef.current?.contains(t) || panelRef.current?.contains(t)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onScroll = () => {
      setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [open])

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={toggle}
        className={`press inline-flex h-9 items-center gap-1.5 rounded-md bg-surface-card/70 px-3 text-label font-medium text-body hover:bg-surface-card ${className}`}
      >
        <span className="text-muted">{label}</span>
        <span className="text-ink">{current?.label ?? ''}</span>
        <ChevronDown
          className={`text-muted transition-transform duration-160 ease-out ${open ? 'rotate-180' : ''}`}
          size={14}
          strokeWidth={2}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          ref={panelRef}
          id={listId}
          role="listbox"
          aria-label={label}
          className="fixed z-50 flex flex-col gap-0.5 rounded-md bg-surface p-1 shadow-[0_12px_32px_rgba(20,20,19,0.14)]"
          style={{
            left: pos.x,
            top: pos.y,
            width: panelWidth,
            maxHeight: 264,
            transform: pos.up ? 'translateY(-100%)' : undefined,
          }}
        >
          {options.map((o) => {
            const active = o.value === value
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
                className={`flex h-9 items-center rounded-sm px-2.5 text-left text-label transition-colors duration-120 ${
                  active
                    ? 'bg-primary-soft font-medium text-ink'
                    : 'text-body hover:bg-surface-subtle'
                }`}
              >
                {o.label}
              </button>
            )
          })}
        </div>
      ) : null}
    </>
  )
}
