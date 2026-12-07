import type { DeviceCategory } from '@/data/types'
import { CATEGORY_LABEL } from '@/data/types'
import { categoryBuckets, type DeviceRow } from '@/store/selectors'

interface CategoryBarsProps {
  rows: readonly DeviceRow[]
  focusCategory: DeviceCategory | null
}

/**
 * 联动第二层：选中设备的类别在这里提亮，其余压暗。
 * 不用整条高亮色块——压暗比提亮更能说明「焦点在哪」。
 */
export function CategoryBars({ rows, focusCategory }: CategoryBarsProps) {
  const buckets = categoryBuckets(rows)
  const max = Math.max(...buckets.map((b) => b.count), 1)

  return (
    <section className="border-t border-white/6 pt-4">
      <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-dark-soft">
        分类占用
      </h3>
      <ul className="mt-3 flex flex-col gap-2">
        {buckets.map((b) => {
          const dimmed = focusCategory !== null && b.category !== focusCategory
          const focused = focusCategory === b.category
          return (
            <li
              key={b.category}
              className={`flex items-center gap-2.5 transition-opacity duration-200 ${
                dimmed ? 'opacity-35' : 'opacity-100'
              }`}
            >
              <span
                className={`w-[64px] shrink-0 text-[12px] ${
                  focused ? 'text-on-dark' : 'text-on-dark-soft'
                }`}
              >
                {CATEGORY_LABEL[b.category]}
              </span>
              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-[3px] bg-white/6">
                <div
                  className={`h-full rounded-[3px] transition-[width,background-color] duration-220 ease-out ${
                    focused ? 'bg-primary' : 'bg-white/35'
                  }`}
                  style={{ width: `${String((b.count / max) * 100)}%` }}
                />
              </div>
              <span className="tabular w-5 shrink-0 text-right text-[12px] text-on-dark-soft">
                {b.count}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
