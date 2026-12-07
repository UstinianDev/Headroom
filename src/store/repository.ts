import type { DeviceDataset } from '@/data/types'

const KEY = 'devices:v1'

/** 240–480ms，用于真实触发加载态而不是摆一个假 spinner */
const LATENCY_MIN = 240
const LATENCY_MAX = 480

export interface LatencyConfig {
  min: number
  max: number
}

export const PROD_LATENCY: LatencyConfig = { min: LATENCY_MIN, max: LATENCY_MAX }
export const NO_LATENCY: LatencyConfig = { min: 0, max: 0 }

let latency: LatencyConfig = PROD_LATENCY

export function setLatency(next: LatencyConfig): void {
  latency = next
}

function wait(): Promise<void> {
  if (latency.max === 0) return Promise.resolve()
  const ms = latency.min + Math.random() * (latency.max - latency.min)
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

  async persist(dataset: DeviceDataset): Promise<DeviceDataset> {
    await wait()
    saveDataset(dataset)
    return dataset
  },
}
