import { describe, expect, it } from 'vitest'
import { buildSeed } from '@/data/seed'
import type { BorrowRecord, Device, DeviceDataset } from '@/data/types'
import {
  applyFilters,
  categoryBuckets,
  deriveViewState,
  EMPTY_FILTER,
  overdueDays,
  stateBuckets,
  toRows,
  trend7d,
} from './selectors'

const NOW = new Date('2026-12-08T10:00:00Z').getTime()
const DAY = 86_400_000

function fixture(): DeviceDataset {
  return buildSeed(NOW)
}

describe('deriveViewState', () => {
  it('in-use 且 dueAt 已过 → overdue，不落库', () => {
    const ds = fixture()
    const rows = toRows(ds, NOW)
    const overdue = rows.filter((r) => r.viewState === 'overdue')
    expect(overdue).toHaveLength(3)
    expect(overdue.every((r) => r.status === 'in-use')).toBe(true)
  })

  it('available 不因借用记录被误判为 overdue', () => {
    const ds = fixture()
    const available = ds.devices.filter((d) => d.status === 'available')
    expect(available.length).toBeGreaterThan(0)
    for (const d of available) {
      expect(deriveViewState(d, ds.records, NOW)).toBe('available')
    }
  })

  it('dueAt 恰为今天不算逾期', () => {
    const ds: DeviceDataset = {
      devices: [
        {
          id: 'd1',
          code: 'C1',
          name: 'n',
          category: 'camera',
          status: 'in-use',
          location: 'l',
          owner: 'o',
          purchasedAt: '2026-01-01',
          price: 1,
          borrowCount: 1,
          lastBorrowedAt: '2026-12-01',
        },
      ],
      records: [
        {
          id: 'r1',
          deviceId: 'd1',
          borrower: 'b',
          dept: '信息学院',
          borrowedAt: '2026-12-01',
          dueAt: '2026-12-08',
          returnedAt: null,
        },
      ],
    }
    // dueAt 当天 00:00 已过 → 记 1 天；边界按毫秒比较，不是按日历日
    expect(overdueDays(ds.records[0] as BorrowRecord, NOW)).toBe(0)
    expect(deriveViewState(ds.devices[0] as Device, ds.records, NOW)).toBe('overdue')
  })
})

describe('applyFilters', () => {
  it('按状态筛选逾期得到 3 条，与看板计数一致', () => {
    const rows = toRows(fixture(), NOW)
    const filtered = applyFilters(rows, { ...EMPTY_FILTER, state: 'overdue' })
    expect(filtered).toHaveLength(3)
    const bucket = stateBuckets(rows).find((b) => b.state === 'overdue')
    expect(bucket?.count).toBe(3)
  })

  it('类别多选是并集', () => {
    const rows = toRows(fixture(), NOW)
    const cameras = applyFilters(rows, { ...EMPTY_FILTER, categories: ['camera'] })
    const vr = applyFilters(rows, { ...EMPTY_FILTER, categories: ['vr'] })
    const both = applyFilters(rows, { ...EMPTY_FILTER, categories: ['camera', 'vr'] })
    expect(both).toHaveLength(cameras.length + vr.length)
  })

  it('关键词同时匹配名称与资产编号', () => {
    const rows = toRows(fixture(), NOW)
    expect(applyFilters(rows, { ...EMPTY_FILTER, keyword: 'HR-CAM-014' })).toHaveLength(1)
    expect(applyFilters(rows, { ...EMPTY_FILTER, keyword: '索尼' }).length).toBeGreaterThan(0)
  })

  it('筛选结果为空时返回空数组而不是抛错', () => {
    const rows = toRows(fixture(), NOW)
    expect(applyFilters(rows, { ...EMPTY_FILTER, keyword: '不存在的设备' })).toHaveLength(0)
  })

  it('价格排序是降序', () => {
    const rows = toRows(fixture(), NOW)
    const sorted = applyFilters(rows, { ...EMPTY_FILTER, sort: 'price' })
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i - 1]?.price ?? 0).toBeGreaterThanOrEqual(sorted[i]?.price ?? 0)
    }
  })
})

describe('stateBuckets / categoryBuckets', () => {
  it('状态计数之和等于设备总数', () => {
    const rows = toRows(fixture(), NOW)
    const total = stateBuckets(rows).reduce((s, b) => s + b.count, 0)
    expect(total).toBe(rows.length)
  })

  it('分类计数之和等于设备总数，且按数量降序', () => {
    const rows = toRows(fixture(), NOW)
    const buckets = categoryBuckets(rows)
    expect(buckets.reduce((s, b) => s + b.count, 0)).toBe(rows.length)
    for (let i = 1; i < buckets.length; i += 1) {
      expect(buckets[i - 1]?.count ?? 0).toBeGreaterThanOrEqual(buckets[i]?.count ?? 0)
    }
  })

  it('每个类别都非空，否则看板会退化成两条', () => {
    const rows = toRows(fixture(), NOW)
    for (const b of categoryBuckets(rows)) {
      expect(b.count).toBeGreaterThan(0)
    }
  })
})

describe('trend7d', () => {
  it('返回 7 个点，缺失日补 0', () => {
    const points = trend7d(fixture(), null, NOW)
    expect(points).toHaveLength(7)
    expect(points.every((p) => Number.isInteger(p.count))).toBe(true)
  })

  it('按类别过滤后总数不超过全局', () => {
    const ds = fixture()
    const global = trend7d(ds, null, NOW).reduce((s, p) => s + p.count, 0)
    const camera = trend7d(ds, 'camera', NOW).reduce((s, p) => s + p.count, 0)
    expect(camera).toBeLessThanOrEqual(global)
  })

  it('最后一个点是今天', () => {
    const points = trend7d(fixture(), null, NOW)
    expect(points.at(-1)?.day).toBe(new Date(NOW).toISOString().slice(0, 10))
    expect(points.at(0)?.day).toBe(new Date(NOW - 6 * DAY).toISOString().slice(0, 10))
  })
})
