import { memo } from 'react'
import type { DeviceRow as Row } from '@/store/selectors'
import { CATEGORY_LABEL } from '@/data/types'
import { StatusBadge } from '@/components/StatusBadge'

interface DeviceRowItemProps {
  row: Row
  selected: boolean
  /** 唯一授权时刻：首屏逐行落位。其余场景为 false */
  entering: boolean
  enterDelay: number
  /** 正在被拖走的行：半透明，让指针位置成为视觉焦点 */
  dragging: boolean
  /** 指针按住中：左侧翘起 8px，给出「已经抓住了」的即时反馈 */
  pressed: boolean
  dragHandler: React.HTMLAttributes<HTMLDivElement> & {
    onClick: (e: React.MouseEvent) => void
  }
}

function DeviceRowItemImpl({
  row,
  selected,
  entering,
  enterDelay,
  dragging,
  pressed,
  dragHandler,
}: DeviceRowItemProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      data-device-id={row.id}
      {...dragHandler}
      className={`group relative flex h-16 cursor-pointer touch-pan-y items-center gap-3 border-b border-hairline-soft px-4 transition-[background-color,opacity,transform,box-shadow] duration-140 ease-out ${
        selected ? 'bg-surface-card' : 'hover:bg-[#f7f4ee]'
      } ${dragging ? 'opacity-40' : ''} ${
        pressed ? 'z-10 shadow-[0_6px_18px_rgba(20,20,19,0.10)]' : ''
      } ${entering ? 'animate-[row-enter_260ms_cubic-bezier(0.16,1,0.3,1)_both]' : ''}`}
      style={{
        ...(entering ? { animationDelay: `${String(enterDelay)}ms` } : {}),
        // 左侧翘起：支点在右，顺时针（正角度）抬左端。
        // 按住时不挂入场动画——CSS 动画会覆盖 inline transform，导致翘起失效
        ...(pressed && !entering
          ? { transform: 'rotate(1.6deg)', transformOrigin: 'right center' }
          : {}),
      }}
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
