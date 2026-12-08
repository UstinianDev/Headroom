import type {
  BorrowRecord,
  Device,
  DeviceCategory,
  DeviceDataset,
  DeviceViewState,
} from '@/data/types'
import { CATEGORIES } from '@/data/types'

const DAY = 86_400_000

/**
 * 逾期是派生值，不是设备属性。
 * 落库会让状态在 dueAt 跨过当前时刻时静默失真，需要定时任务修正。
 */
export function deriveViewState(
  device: Device,
  records: readonly BorrowRecord[],
  nowMs: number,
): DeviceViewState {
  if (device.status !== 'in-use') return device.status
  const open = records.find((r) => r.deviceId === device.id && r.returnedAt === null)
  if (!open) return device.status
  return new Date(open.dueAt).getTime() < nowMs ? 'overdue' : device.status
}

export function overdueDays(record: BorrowRecord, nowMs: number): number {
  const diff = nowMs - new Date(record.dueAt).getTime()
  return diff <= 0 ? 0 : Math.floor(diff / DAY)
}

export interface DeviceRow extends Device {
  viewState: DeviceViewState
  activeRecord: BorrowRecord | null
  overdueBy: number
}

/**
 * 行对象缓存。
 *
 * 每次 toRows 都新建对象的话，DeviceRowItem 的 memo 全部失效，
 * 改一台设备的状态会重渲染全部 28 行——实测状态切换后到绘制完成要 60–98ms。
 * 按 Device 对象做弱引用缓存后，只有真正变了的设备产生新行对象，其余复用引用。
 *
 * nowMs 按 30 秒分桶：逾期天数是以天为单位的，30 秒内不可能变，
 * 但 useNow 就是 30 秒走一格，所以桶边界与时钟天然对齐。
 */
const NOW_BUCKET_MS = 30_000
const rowMemo = new WeakMap<
  Device,
  { records: readonly BorrowRecord[]; bucket: number; row: DeviceRow }
>()

export function toRows(dataset: DeviceDataset, nowMs: number): DeviceRow[] {
  const bucket = Math.floor(nowMs / NOW_BUCKET_MS)
  return dataset.devices.map((device) => {
    const cached = rowMemo.get(device)
    if (cached && cached.records === dataset.records && cached.bucket === bucket) {
      return cached.row
    }
    const open =
      dataset.records.find((r) => r.deviceId === device.id && r.returnedAt === null) ?? null
    const row: DeviceRow = {
      ...device,
      viewState: deriveViewState(device, dataset.records, nowMs),
      activeRecord: open,
      overdueBy: open ? overdueDays(open, nowMs) : 0,
    }
    rowMemo.set(device, { records: dataset.records, bucket, row })
    return row
  })
}

export type SortKey = 'recent' | 'price' | 'borrowCount' | 'name'

/**
 * custom = 手动拖拽顺序，直接沿用 dataset.devices 的数组次序。
 * 它不是一个可比较的排序键，所以不进 SortKey：数组本身就是顺序。
 */
export type SortMode = SortKey | 'custom'

export interface FilterState {
  categories: DeviceCategory[]
  state: DeviceViewState | null
  keyword: string
  sort: SortMode
}

export const EMPTY_FILTER: FilterState = {
  categories: [],
  state: null,
  keyword: '',
  sort: 'recent',
}

export function applyFilters(rows: readonly DeviceRow[], filter: FilterState): DeviceRow[] {
  const keyword = filter.keyword.trim().toLowerCase()
  const filtered = rows.filter((row) => {
    if (filter.categories.length > 0 && !filter.categories.includes(row.category)) return false
    if (filter.state !== null && row.viewState !== filter.state) return false
    if (keyword.length > 0) {
      const haystack = `${row.name} ${row.code}`.toLowerCase()
      if (!haystack.includes(keyword)) return false
    }
    return true
  })
  return sortRows(filtered, filter.sort)
}

export function sortRows(rows: readonly DeviceRow[], sort: SortMode): DeviceRow[] {
  const copy = [...rows]
  switch (sort) {
    case 'custom':
      return copy
    case 'recent':
      return copy.sort((a, b) => (b.lastBorrowedAt ?? '').localeCompare(a.lastBorrowedAt ?? ''))
    case 'price':
      return copy.sort((a, b) => b.price - a.price)
    case 'borrowCount':
      return copy.sort((a, b) => b.borrowCount - a.borrowCount)
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'))
  }
}

export interface StateBucket {
  state: DeviceViewState
  count: number
  ratio: number
}

export function stateBuckets(rows: readonly DeviceRow[]): StateBucket[] {
  const order: DeviceViewState[] = ['available', 'in-use', 'maintenance', 'overdue']
  const total = rows.length || 1
  return order.map((state) => {
    const count = rows.filter((r) => r.viewState === state).length
    return { state, count, ratio: count / total }
  })
}

export interface CategoryBucket {
  category: DeviceCategory
  count: number
  ratio: number
}

export function categoryBuckets(rows: readonly DeviceRow[]): CategoryBucket[] {
  const total = rows.length || 1
  return CATEGORIES.map((category) => {
    const count = rows.filter((r) => r.category === category).length
    return { category, count, ratio: count / total }
  }).sort((a, b) => b.count - a.count)
}

/**
 * 近 7 日借出趋势。传 category = null 为全局，传类别则只算该类别。
 * 返回从 6 天前到今天的 7 个点，缺失日补 0，否则折线会跳。
 */
export interface TrendPoint {
  day: string
  count: number
}

export function trend7d(
  dataset: DeviceDataset,
  category: DeviceCategory | null,
  nowMs: number,
): TrendPoint[] {
  const categoryIds =
    category === null
      ? null
      : new Set(dataset.devices.filter((d) => d.category === category).map((d) => d.id))

  const points: TrendPoint[] = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const dayMs = nowMs - offset * DAY
    const day = new Date(dayMs).toISOString().slice(0, 10)
    const count = dataset.records.filter((r) => {
      if (categoryIds !== null && !categoryIds.has(r.deviceId)) return false
      return r.borrowedAt === day
    }).length
    points.push({ day, count })
  }
  return points
}
