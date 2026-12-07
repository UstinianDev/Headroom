import type { Device, DeviceCategory } from '@/data/types'

export interface DraftState {
  code: string
  name: string
  category: DeviceCategory
  location: string
  owner: string
  price: string
  status: Device['status']
}

export function initialDraft(device: Device | null): DraftState {
  if (device === null) {
    return {
      code: '',
      name: '',
      category: 'camera',
      location: '',
      owner: '',
      price: '',
      status: 'available',
    }
  }
  return {
    code: device.code,
    name: device.name,
    category: device.category,
    location: device.location,
    owner: device.owner,
    price: String(device.price),
    status: device.status,
  }
}

/** 空字段有兜底值，避免把「未填」当成错误拦住保存 */
export function filledOrDefault(value: string, fallback: string): string {
  return value.trim().length > 0 ? value.trim() : fallback
}
