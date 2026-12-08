import type { DeviceDataset } from '@/data/types'
import { toRows } from '@/store/selectors'
import { overdueDays } from '@/store/selectors'

interface OverdueListProps {
  dataset: DeviceDataset
  nowMs: number
  selectedId: string | null
  onSelect: (id: string) => void
}

/** 逾期清单是行动项，不是统计项——每条都能点回列表 */
export function OverdueList({ dataset, nowMs, selectedId, onSelect }: OverdueListProps) {
  const overdue = toRows(dataset, nowMs)
    .filter((r) => r.viewState === 'overdue')
    .sort((a, b) => b.overdueBy - a.overdueBy)

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h3 className="text-micro font-normal uppercase tracking-[0.14em] text-on-dark-soft">
          逾期
        </h3>
        <span className="tabular text-micro font-normal text-on-dark-soft">
          {overdue.length} 台
        </span>
      </div>

      {overdue.length === 0 ? (
        <p className="mt-2 text-label leading-relaxed text-on-dark-soft">
          全部按期归还，没人拖货。
        </p>
      ) : (
        <ul className="mt-2 flex flex-col gap-0.5">
          {overdue.map((row) => {
            const record = row.activeRecord
            const days = record ? overdueDays(record, nowMs) : 0
            return (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(row.id)
                  }}
                  aria-pressed={row.id === selectedId}
                  className={`flex h-9 w-full items-center justify-between gap-2 rounded-sm px-2 text-left transition-colors duration-120 hover:bg-white/6 ${
                    row.id === selectedId ? 'bg-white/8' : ''
                  }`}
                >
                  <span className="min-w-0 truncate text-label font-normal text-on-dark">
                    {row.name}
                  </span>
                  <span className="tabular shrink-0 text-label font-normal text-overdue-on-dark">
                    +{days} 天
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
