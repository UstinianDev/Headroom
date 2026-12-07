import type { DeviceViewState } from '@/data/types'
import { STATUS_LABEL } from '@/data/types'

const DOT: Record<DeviceViewState, string> = {
  available: 'bg-available',
  'in-use': 'bg-in-use',
  maintenance: 'bg-maintenance',
  overdue: 'bg-overdue',
}

const SURFACE: Record<DeviceViewState, string> = {
  available: 'bg-available/12 text-body',
  'in-use': 'bg-in-use/12 text-body',
  maintenance: 'bg-maintenance/12 text-body',
  overdue: 'bg-overdue/12 text-body',
}

interface StatusBadgeProps {
  state: DeviceViewState
  compact?: boolean
}

export function StatusBadge({ state, compact = false }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${SURFACE[state]} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[12px]'
      } font-medium leading-none`}
    >
      <span className={`size-1.5 shrink-0 rounded-full ${DOT[state]}`} aria-hidden />
      {STATUS_LABEL[state]}
    </span>
  )
}
