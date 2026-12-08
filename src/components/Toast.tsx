import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

type ToastTone = 'success' | 'error'

interface ToastItem {
  id: number
  tone: ToastTone
  message: string
}

interface ToastApi {
  success: (message: string) => void
  error: (message: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)

  const push = useCallback((tone: ToastTone, message: string) => {
    seq.current += 1
    const id = seq.current
    setItems((prev) => [...prev, { id, tone, message }])
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id))
    }, 3000)
  }, [])

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => {
        push('success', message)
      },
      error: (message) => {
        push('error', message)
      },
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed right-6 top-6 z-50 flex w-[360px] max-w-[calc(100vw-3rem)] flex-col gap-2"
        aria-live="polite"
        aria-atomic="false"
      >
        {items.map((item) => (
          <ToastCard key={item.id} item={item} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastCard({ item }: { item: ToastItem }) {
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setEntered(true)
    })
    return () => {
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-center gap-2.5 rounded-lg bg-dark px-4 py-3 text-caption text-on-dark shadow-[0_8px_24px_rgba(20,20,19,0.18)] transition-[opacity,transform] duration-180 ease-out ${
        entered ? 'translate-y-0 opacity-100' : '-translate-y-1.5 opacity-0'
      }`}
    >
      <span
        className={`size-2 shrink-0 rounded-full ${item.tone === 'success' ? 'bg-success' : 'bg-error'}`}
        aria-hidden
      />
      <span>{item.message}</span>
    </div>
  )
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast 必须在 ToastProvider 内使用')
  return ctx
}
