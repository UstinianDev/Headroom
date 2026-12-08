import type { DeviceDataset } from '@/data/types'

const KEY = 'devices:v1'

/**
 * 首次加载的模拟延迟：240–480ms，用于真实触发骨架屏。
 * 写操作不走这个延迟——见 persist 的注释。
 */
const LATENCY_MIN = 240
const LATENCY_MAX = 480

function wait(): Promise<void> {
  const ms = LATENCY_MIN + Math.random() * (LATENCY_MAX - LATENCY_MIN)
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function isDataset(value: unknown): value is DeviceDataset {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<DeviceDataset>
  return Array.isArray(candidate.devices) && Array.isArray(candidate.records)
}

export function loadDataset(fallback: () => DeviceDataset): DeviceDataset {
  const raw = globalThis.localStorage.getItem(KEY)
  if (!raw) {
    const seeded = fallback()
    saveDataset(seeded)
    return seeded
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (isDataset(parsed)) return parsed
  } catch {
    /* 数据损坏时回落到种子数据，不让用户看到白屏 */
  }
  const seeded = fallback()
  saveDataset(seeded)
  return seeded
}

export function saveDataset(dataset: DeviceDataset): void {
  try {
    globalThis.localStorage.setItem(KEY, JSON.stringify(dataset))
  } catch {
    /* 隐私模式下降级为内存态 */
  }
}

export function clearDataset(): void {
  try {
    globalThis.localStorage.removeItem(KEY)
  } catch {
    /* 同上 */
  }
}

/**
 * 仓储层：所有 CRUD 都带延迟，模拟真实后端。
 * 组件只关心 isLoading 与结果，不关心延迟从哪来。
 */
export const repository = {
  async fetchAll(fallback: () => DeviceDataset): Promise<DeviceDataset> {
    await wait()
    return loadDataset(fallback)
  },

  /**
   * 写操作不再模拟网络延迟。
   *
   * 延迟的唯一用途是让加载态「真实发生」，而写操作已经有乐观更新兜住界面，
   * 再叠一层 240–480ms 只会让每次改状态都像卡了一下——用户感知不到任何信息，
   * 只感知到慢。同步写盘、异步返回，保持接口仍是 Promise。
   */
  persist(dataset: DeviceDataset): Promise<DeviceDataset> {
    saveDataset(dataset)
    return Promise.resolve(dataset)
  },
}
