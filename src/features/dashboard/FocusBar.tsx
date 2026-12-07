import type { DeviceCategory } from '@/data/types'
import { CATEGORY_LABEL } from '@/data/types'
import type { DeviceRow } from '@/store/selectors'
import { useCountUp } from './useCountUp'

interface FocusBarProps {
  focusCategory: DeviceCategory | null
  rows: readonly DeviceRow[]
}

/**
 * 联动第一层：选中设备后，看板顶部显示「当前聚焦」。
 * 没选中时展示全局余量，不与上方重复。
 */
export function FocusBar({ focusCategory, rows }: FocusBarProps) {
  const scoped = focusCategory === null ? rows : rows.filter((r) => r.category === focusCategory)
  const available = scoped.filter((r) => r.viewState === 'available').length
  const total = scoped.length
  const count = useCountUp(available)

  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-dark-soft">
        {focusCategory === null ? '全局余量' : `当前聚焦 · ${CATEGORY_LABEL[focusCategory]}`}
      </p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="tabular font-display text-[38px] font-medium leading-none text-on-dark">
          {count}
        </span>
        <span className="text-[13px] text-on-dark-soft">/ {String(total)} 台可借</span>
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-on-dark-soft">
        {focusCategory === null
          ? '点左边任意一台设备，这里会收窄到它的类别。'
          : `这一类还有 ${String(available)} 台没借出去。`}
      </p>
    </div>
  )
}
