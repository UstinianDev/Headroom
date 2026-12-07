import { useDevices } from '@/store/deviceStore'
import { toRows } from '@/store/selectors'
import { useNow } from '@/lib/clock'
import { Skeleton } from '@/components/Skeleton'
import { StatusDistribution } from './StatusDistribution'
import { CategoryBars } from './CategoryBars'
import { TrendChart } from './TrendChart'
import { OverdueList } from './OverdueList'
import { FocusBar } from './FocusBar'

export function Dashboard() {
  const { phase, dataset, selectedDevice, select } = useDevices()
  const now = useNow()
  const rows = toRows(dataset, now)
  const focusCategory = selectedDevice?.category ?? null

  if (phase === 'loading') {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton lines={2} />
        <Skeleton lines={5} />
        <Skeleton lines={3} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <FocusBar focusCategory={focusCategory} rows={rows} />
      <StatusDistribution rows={rows} />
      <CategoryBars rows={rows} focusCategory={focusCategory} />
      <TrendChart dataset={dataset} focusCategory={focusCategory} nowMs={now} />
      <OverdueList
        dataset={dataset}
        nowMs={now}
        selectedId={selectedDevice?.id ?? null}
        onSelect={select}
      />
    </div>
  )
}
