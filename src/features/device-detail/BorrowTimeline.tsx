import type { BorrowRecord } from '@/data/types'
import { formatDate } from '@/lib/format'

interface BorrowTimelineProps {
  records: BorrowRecord[]
  nowMs: number
}

export function BorrowTimeline({ records, nowMs }: BorrowTimelineProps) {
  if (records.length === 0) {
    return <p className="text-caption leading-relaxed text-muted">这台还没被借过，随时可以拿。</p>
  }

  return (
    <ol className="flex flex-col">
      {records.map((record, i) => {
        const open = record.returnedAt === null
        const late = open && new Date(record.dueAt).getTime() < nowMs
        return (
          <li key={record.id} className="relative flex gap-3.5 pb-5 last:pb-0">
            {/* 竖线连到最后一条为止 */}
            {i < records.length - 1 ? (
              <span
                aria-hidden
                className="absolute left-[5px] top-3.5 h-[calc(100%-8px)] w-px bg-hairline"
              />
            ) : null}
            <span
              aria-hidden
              className={`relative mt-1 size-2.5 shrink-0 rounded-full ring-2 ring-canvas ${
                late ? 'bg-overdue' : open ? 'bg-primary' : 'bg-hairline'
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="truncate text-caption font-medium text-ink">
                  {record.borrower}
                </span>
                <span className="shrink-0 text-label text-muted-soft">{record.dept}</span>
              </div>
              <p className="tabular mt-1 text-label leading-relaxed text-muted">
                {formatDate(record.borrowedAt)} 借出 · 应还 {formatDate(record.dueAt)}
                {record.returnedAt ? ` · ${formatDate(record.returnedAt)} 已还` : late ? ' · 已逾期' : ' · 借用中'}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
