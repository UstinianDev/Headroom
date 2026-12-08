import type { DeviceViewState } from '@/data/types'
import { STATUS_LABEL } from '@/data/types'
import { stateBuckets, type DeviceRow } from '@/store/selectors'

const BAR: Record<DeviceViewState, string> = {
  available: 'bg-available',
  'in-use': 'bg-in-use',
  maintenance: 'bg-maintenance',
  overdue: 'bg-overdue',
}

/**
 * 看板内的分区靠留白与色阶分层，不做嵌套卡片、不画分隔线。
 * 深色区文字字重比浅色区细一档：反白字在深底上会「发胖」。
 */
export function StatusDistribution({ rows }: { rows: readonly DeviceRow[] }) {
  const buckets = stateBuckets(rows)

  return (
    <section>
      <h3 className="text-micro font-normal uppercase tracking-[0.14em] text-on-dark-soft">
        状态分布
      </h3>
      <ul className="mt-3 flex flex-col gap-2.5">
        {buckets.map((b) => (
          <li key={b.state} className="flex items-center gap-3">
            <span className={`size-1.5 shrink-0 rounded-full ${BAR[b.state]}`} aria-hidden />
            <span className="w-[76px] shrink-0 text-label font-normal text-on-dark">
              {STATUS_LABEL[b.state]}
            </span>
            <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white/6">
              <div
                className={`h-full rounded-full ${BAR[b.state]} transition-[width] duration-220 ease-out`}
                style={{ width: `${String(Math.max(b.ratio * 100, b.count > 0 ? 4 : 0))}%` }}
              />
            </div>
            <span className="tabular w-6 shrink-0 text-right text-label font-normal text-on-dark">
              {b.count}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
