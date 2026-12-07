import type { ReactNode } from 'react'
import { Button } from './Button'

interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string | undefined
  onAction?: (() => void) | undefined
  icon?: ReactNode
}

/**
 * 空状态必须教学：说明为什么空、下一步做什么。
 * 禁止「暂无数据」这类结论式文案。
 */
export function EmptyState({ title, description, actionLabel, onAction, icon }: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-[320px] flex-col items-start gap-3 py-16">
      {icon ? <div className="text-muted-soft">{icon}</div> : null}
      <h3 className="font-display text-[22px] font-medium leading-snug text-ink">{title}</h3>
      <p className="text-[13px] leading-relaxed text-muted">{description}</p>
      {actionLabel !== undefined && onAction ? (
        <Button variant="primary" size="sm" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
