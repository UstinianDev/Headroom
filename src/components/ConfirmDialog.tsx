import { useEffect, useRef } from 'react'
import { Button } from './Button'
import { MixedTitle } from './MixedTitle'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
  pending?: boolean
}

/**
 * 危险操作的二次确认。用原生 <dialog>，焦点陷阱与 Esc 由浏览器负责。
 * 默认焦点落在「取消」，避免回车误删。
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  pending = false,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handleCancel = (e: Event) => {
      e.preventDefault()
      onCancel()
    }
    el.addEventListener('cancel', handleCancel)
    return () => {
      el.removeEventListener('cancel', handleCancel)
    }
  }, [onCancel])

  return (
    <dialog
      ref={ref}
      className="m-auto w-[400px] max-w-[calc(100vw-2rem)] rounded-xl bg-surface p-6 text-ink shadow-[0_24px_64px_rgba(20,20,19,0.24)] backdrop:bg-ink/25 backdrop:backdrop-blur-[2px]"
      aria-labelledby="confirm-title"
    >
      <h2 id="confirm-title" className="font-display text-subtitle font-medium leading-snug">
        <MixedTitle text={title} />
      </h2>
      <p className="mt-2 text-caption leading-relaxed text-muted">{description}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={pending}>
          取消
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={pending}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
