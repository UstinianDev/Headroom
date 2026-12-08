import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'md' | 'sm'
  loading?: boolean
  icon?: ReactNode
}

/**
 * 不画边框：primary 靠色块，secondary 靠 1% 色阶差（surface vs surface-card）。
 * 唯一保留描边的是 secondary 的 hairline——白底在奶油画布上不描边会浮不起来。
 */
const VARIANT: Record<Variant, string> = {
  primary: 'bg-primary-strong text-white shadow-[0_1px_2px_rgba(20,20,19,0.12)] hover:bg-primary-active',
  secondary: 'bg-surface text-ink ring-1 ring-hairline hover:bg-surface-subtle',
  ghost: 'bg-transparent text-body hover:bg-surface-card',
  danger: 'bg-error text-white shadow-[0_1px_2px_rgba(20,20,19,0.12)] hover:brightness-95',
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
      className={`press inline-flex items-center justify-center gap-2 rounded-md font-medium leading-none disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT[variant]} ${
        size === 'md' ? 'h-11 px-5 text-label' : 'h-9 px-3.5 text-label'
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
