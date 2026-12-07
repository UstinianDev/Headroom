import type { DeviceViewState } from '@/data/types'
import { STATUS_LABEL } from '@/data/types'
import { stateBuckets, type DeviceRow } from '@/store/selectors'

const BAR: Record<DeviceViewState, string> = {
  available: 'bg-available',
  'in-use': 'bg-in-use',
  maintenance: 'bg-maintenance',
  overdue: 'bg-overdue',
}

/** 看板内的分区靠分隔线，不做嵌套卡片 */
export function StatusDistribution({ rows }: { rows: readonly DeviceRow[] }) {
  const buckets = stateBuckets(rows)

  return (
    <section className="border-t border-white/6 pt-4">
      <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-dark-soft">
        状态分布
      </h3>
      <ul className="mt-3 flex flex-col gap-2.5">
        {buckets.map((b) => (
          <li key={b.state} className="flex items-center gap-3">
            <span className={`size-1.5 shrink-0 rounded-full ${BAR[b.state]}`} aria-hidden />
            <span className="w-[92px] shrink-0 text-[12px] text-on-dark">
              {STATUS_LABEL[b.state]}
            </span>
            <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white/6">
              <div
                className={`h-full rounded-full ${BAR[b.state]} transition-[width] duration-220 ease-out`}
                style={{ width: `${String(Math.max(b.ratio * 100, b.count > 0 ? 4 : 0))}%` }}
              />
            </div>
            <span className="tabular w-6 shrink-0 text-right text-[12px] text-on-dark">
              {b.count}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
