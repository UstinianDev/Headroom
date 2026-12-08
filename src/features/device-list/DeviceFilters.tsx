import { Search, X } from 'lucide-react'
import type { DeviceCategory, DeviceViewState } from '@/data/types'
import { CATEGORIES, CATEGORY_LABEL, STATUS_LABEL } from '@/data/types'
import type { FilterState, SortMode } from '@/store/selectors'
import { Popover } from '@/components/Popover'

const STATE_OPTIONS: { value: DeviceViewState | null; label: string }[] = [
  { value: null, label: '全部' },
  { value: 'available', label: STATUS_LABEL.available },
  { value: 'in-use', label: STATUS_LABEL['in-use'] },
  { value: 'maintenance', label: STATUS_LABEL.maintenance },
  { value: 'overdue', label: STATUS_LABEL.overdue },
]

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'recent', label: '最近借用' },
  { value: 'price', label: '价格' },
  { value: 'borrowCount', label: '借用次数' },
  { value: 'name', label: '名称' },
  { value: 'custom', label: '手动顺序' },
]

interface DeviceFiltersProps {
  filter: FilterState
  onChange: (next: FilterState) => void
  resultCount: number
  totalCount: number
}

/**
 * 侧栏筛选。
 *
 * 间距规则：组间 16px、组内 6px——组间明显比组内松，扫读时自然分块。
 * 两侧留白统一 px-5，与列表行、底部计数条同一把尺子。
 */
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
    <div className="flex flex-col gap-4 border-b border-hairline-soft px-5 pb-4 pt-5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
          size={16}
          strokeWidth={1.75}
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
          className="h-10 w-full rounded-md bg-surface pl-10 pr-3 text-label text-ink outline-none ring-1 ring-hairline transition-[box-shadow] duration-120 placeholder:text-muted-soft focus:ring-2 focus:ring-primary/35"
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
              className={`press h-8 rounded-sm px-3 text-label font-medium ${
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
              className={`press h-8 rounded-sm px-3 text-label ${
                active
                  ? 'bg-primary-soft text-ink'
                  : 'bg-surface text-muted hover:bg-surface-subtle hover:text-body'
              }`}
            >
              {CATEGORY_LABEL[category]}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-2">
        <Popover
          label="排序"
          value={filter.sort}
          options={SORT_OPTIONS}
          onChange={(sort) => {
            onChange({ ...filter, sort })
          }}
          panelWidth={148}
        />

        <div className="flex items-center gap-2">
          <span className="tabular text-label text-muted-soft">
            {resultCount} / {totalCount}
          </span>
          {hasFilter ? (
            <button
              type="button"
              onClick={() => {
                onChange({ ...filter, categories: [], state: null, keyword: '' })
              }}
              className="press inline-flex h-8 items-center gap-1 rounded-sm px-2 text-label text-muted hover:bg-surface-card hover:text-ink"
            >
              <X size={14} strokeWidth={2} aria-hidden />
              清除
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
