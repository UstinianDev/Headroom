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
 *
 * 大数字用无衬线 + lining-nums：Cormorant 的旧式数字会把 13 读成 I3，
 * 而「余量」是这屏最先被扫到的数字，不能有歧义。
 */
export function FocusBar({ focusCategory, rows }: FocusBarProps) {
  const scoped = focusCategory === null ? rows : rows.filter((r) => r.category === focusCategory)
  const available = scoped.filter((r) => r.viewState === 'available').length
  const total = scoped.length
  const count = useCountUp(available)

  return (
    <div>
      <p className="text-micro font-medium uppercase tracking-[0.14em] text-on-dark-soft">
        {focusCategory === null ? '全局余量' : `当前聚焦 · ${CATEGORY_LABEL[focusCategory]}`}
      </p>
      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="tabular text-[2.75rem] font-medium leading-none tracking-[-0.03em] text-on-dark">
          {count}
        </span>
        <span className="tabular text-caption text-on-dark-soft">/ {String(total)} 台可借</span>
      </div>
      <p className="mt-2.5 text-label leading-relaxed text-on-dark-soft">
        {focusCategory === null
          ? '点左边任意一台设备，这里会收窄到它的类别。'
          : `这一类还有 ${String(available)} 台没借出去。`}
      </p>
    </div>
  )
}
