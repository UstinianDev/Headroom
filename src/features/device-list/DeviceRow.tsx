import { memo } from 'react'
import type { DeviceRow as Row } from '@/store/selectors'
import { CATEGORY_LABEL } from '@/data/types'
import { StatusBadge } from '@/components/StatusBadge'

interface DeviceRowItemProps {
  row: Row
  selected: boolean
  onSelect: (id: string) => void
  /** 唯一授权时刻：首屏逐行落位。其余场景为 false */
  entering: boolean
  enterDelay: number
}

function DeviceRowItemImpl({
  row,
  selected,
  onSelect,
  entering,
  enterDelay,
}: DeviceRowItemProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      data-device-id={row.id}
      onClick={() => {
        onSelect(row.id)
      }}
      className={`group relative flex h-16 cursor-pointer items-center gap-3 border-b border-hairline-soft px-4 transition-colors duration-120 ${
        selected ? 'bg-surface-card' : 'hover:bg-[#f7f4ee]'
      } ${entering ? 'animate-[row-enter_260ms_cubic-bezier(0.16,1,0.3,1)_both]' : ''}`}
      style={entering ? { animationDelay: `${String(enterDelay)}ms` } : undefined}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-1.5">
          {/* 选中用圆点，不用单边色条 */}
          <span
            className={`size-1.5 shrink-0 rounded-full transition-opacity duration-120 ${
              selected ? 'bg-primary opacity-100' : 'opacity-0'
            }`}
            aria-hidden
          />
          <span className="truncate text-[14px] font-medium leading-tight text-ink">
            {row.name}
          </span>
        </div>
        <span className="tabular truncate pl-3 text-[12px] leading-none text-muted-soft">
          {row.code} · {CATEGORY_LABEL[row.category]} · {row.location}
        </span>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <StatusBadge state={row.viewState} compact />
        {row.viewState === 'overdue' ? (
          <span className="tabular text-[11px] leading-none text-overdue">
            逾期 {row.overdueBy} 天
          </span>
        ) : null}
      </div>
    </div>
  )
}

export const DeviceRowItem = memo(DeviceRowItemImpl)
