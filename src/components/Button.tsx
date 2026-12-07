import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'md' | 'sm'
  loading?: boolean
  icon?: ReactNode
}

const VARIANT: Record<Variant, string> = {
  primary:
    'bg-primary-strong text-white border-transparent hover:bg-primary-active active:scale-[0.98]',
  secondary:
    'bg-surface text-ink border-hairline hover:bg-surface-card active:scale-[0.98]',
  ghost:
    'bg-transparent text-body border-transparent hover:bg-surface-card active:scale-[0.98]',
  danger:
    'bg-error text-white border-transparent hover:brightness-95 active:scale-[0.98]',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled === true || loading
  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-busy={loading}
      className={`inline-flex items-center justify-center gap-2 rounded-md border font-medium leading-none transition-[background-color,transform] duration-120 ease-out disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT[variant]} ${
        size === 'md' ? 'h-10 px-5 text-[13px]' : 'h-8 px-3 text-[12px]'
      } ${className}`}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {/* 文字保留占位宽度，加载时不抖动 */}
      <span className={loading ? 'opacity-80' : undefined}>{children}</span>
    </button>
  )
}

function Spinner() {
  return (
    <svg
      className="size-4 animate-spin"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      role="presentation"
    >
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
