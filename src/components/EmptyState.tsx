import type { ReactNode } from 'react'
import { Button } from './Button'
import { Constellation } from './Constellation'

interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string | undefined
  onAction?: (() => void) | undefined
  icon?: ReactNode
  /** 主界面空状态：铺对角星带并水平居中 */
  constellation?: boolean
}

/**
 * 空状态必须教学：说明为什么空、下一步做什么。
 * 禁止「暂无数据」这类结论式文案。
 */
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  constellation = false,
}: EmptyStateProps) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden ${
        constellation ? 'h-full max-h-[calc(100dvh-8rem)] min-h-[480px]' : 'min-h-[420px]'
      }`}
    >
      {constellation ? <Constellation /> : null}

      <div
        className={`relative z-10 flex w-full max-w-[340px] flex-col items-center gap-3 text-center ${
          constellation ? 'px-4' : ''
        }`}
      >
        {icon ? <div className="text-muted-soft">{icon}</div> : null}
        <h3 className="font-display text-[26px] font-medium leading-snug text-ink">{title}</h3>
        <p className="text-[13px] leading-relaxed text-muted">{description}</p>
        {actionLabel !== undefined && onAction ? (
          <Button variant="primary" size="sm" onClick={onAction} className="mt-1">
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
