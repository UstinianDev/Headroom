import { Search, X } from 'lucide-react'
import type { DeviceCategory, DeviceViewState } from '@/data/types'
import { CATEGORIES, CATEGORY_LABEL, STATUS_LABEL } from '@/data/types'
import type { FilterState, SortKey } from '@/store/selectors'

const STATE_OPTIONS: { value: DeviceViewState | null; label: string }[] = [
  { value: null, label: '全部' },
  { value: 'available', label: STATUS_LABEL.available },
  { value: 'in-use', label: STATUS_LABEL['in-use'] },
  { value: 'maintenance', label: STATUS_LABEL.maintenance },
  { value: 'overdue', label: STATUS_LABEL.overdue },
]

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'recent', label: '最近借用' },
  { value: 'price', label: '价格' },
  { value: 'borrowCount', label: '借用次数' },
  { value: 'name', label: '名称' },
]

interface DeviceFiltersProps {
  filter: FilterState
  onChange: (next: FilterState) => void
  resultCount: number
  totalCount: number
}

export function DeviceFilters({ filter, onChange, resultCount, totalCount }: DeviceFiltersProps) {
  const toggleCategory = (category: DeviceCategory) => {
    const exists = filter.categories.includes(category)
    onChange({
      ...filter,
      categories: exists
        ? filter.categories.filter((c) => c !== category)
        : [...filter.categories, category],
    })
  }

  const hasFilter =
    filter.categories.length > 0 || filter.state !== null || filter.keyword.trim().length > 0

  return (
    <div className="flex flex-col gap-3 border-b border-hairline px-4 pb-3 pt-4">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-soft"
          aria-hidden
        />
        <input
          type="search"
          value={filter.keyword}
          onChange={(e) => {
            onChange({ ...filter, keyword: e.target.value })
          }}
          placeholder="搜名称或资产编号"
          aria-label="搜索设备"
          className="h-9 w-full rounded-md border border-hairline bg-surface pl-9 pr-3 text-[13px] text-ink outline-none transition-[border-color,box-shadow] duration-120 placeholder:text-muted-soft focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="按状态筛选">
        {STATE_OPTIONS.map((opt) => {
          const active = filter.state === opt.value
          return (
            <button
              key={opt.label}
              type="button"
              aria-pressed={active}
              onClick={() => {
                onChange({ ...filter, state: opt.value })
              }}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors duration-120 ${
                active
                  ? 'bg-surface-card text-ink'
                  : 'text-muted hover:bg-surface-card/60 hover:text-body'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="按类别筛选">
        {CATEGORIES.map((category) => {
          const active = filter.categories.includes(category)
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => {
                toggleCategory(category)
              }}
              className={`rounded-md border px-2.5 py-1 text-[12px] transition-colors duration-120 ${
                active
                  ? 'border-primary/35 bg-primary-soft text-ink'
                  : 'border-hairline text-muted hover:border-hairline hover:bg-surface-card/60 hover:text-body'
              }`}
            >
              {CATEGORY_LABEL[category]}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <label className="flex items-center gap-1.5 text-[12px] text-muted">
          <span className="sr-only">排序</span>
          <select
            value={filter.sort}
            onChange={(e) => {
              onChange({ ...filter, sort: e.target.value as SortKey })
            }}
            className="h-7 rounded-md border border-hairline bg-surface px-1.5 text-[12px] text-body outline-none focus:border-primary"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <span className="tabular text-[12px] text-muted-soft">
            {resultCount} / {totalCount}
          </span>
          {hasFilter ? (
            <button
              type="button"
              onClick={() => {
                onChange({ ...filter, categories: [], state: null, keyword: '' })
              }}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[12px] text-muted transition-colors duration-120 hover:bg-surface-card hover:text-ink"
            >
              <X className="size-3" aria-hidden />
              清除
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
