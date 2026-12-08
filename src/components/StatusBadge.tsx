import type { DeviceViewState } from '@/data/types'
import { STATUS_LABEL } from '@/data/types'

const DOT: Record<DeviceViewState, string> = {
  available: 'bg-available',
  'in-use': 'bg-in-use',
  maintenance: 'bg-maintenance',
  overdue: 'bg-overdue',
}

/** 不用描边，靠状态色 10% 的微对比分层 */
const SURFACE: Record<DeviceViewState, string> = {
  available: 'bg-available/10 text-body',
  'in-use': 'bg-in-use/10 text-body',
  maintenance: 'bg-maintenance/10 text-body',
  overdue: 'bg-overdue/10 text-body',
}

interface StatusBadgeProps {
  state: DeviceViewState
  compact?: boolean
}

export function StatusBadge({ state, compact = false }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${SURFACE[state]} ${
        compact ? 'px-2 py-0.5 text-micro' : 'px-2.5 py-1 text-label'
      } font-medium leading-none`}
    >
      <span className={`size-1.5 shrink-0 rounded-full ${DOT[state]}`} aria-hidden />
      {STATUS_LABEL[state]}
    </span>
  )
}
