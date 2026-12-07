export const CATEGORIES = ['laptop', 'camera', 'projector', 'instrument', 'vr', 'audio'] as const
export type DeviceCategory = (typeof CATEGORIES)[number]

export const STATUSES = ['available', 'in-use', 'maintenance'] as const
export type DeviceStatus = (typeof STATUSES)[number]

/** overdue 是派生状态：in-use 且 dueAt 已成过去。不落库。 */
export type DeviceViewState = DeviceStatus | 'overdue'

export interface Device {
  id: string
  code: string
  name: string
  category: DeviceCategory
  status: DeviceStatus
  location: string
  owner: string
  purchasedAt: string
  price: number
  borrowCount: number
  lastBorrowedAt: string | null
}

export interface BorrowRecord {
  id: string
  deviceId: string
  borrower: string
  dept: string
  borrowedAt: string
  dueAt: string
  returnedAt: string | null
}

export interface DeviceDataset {
  devices: Device[]
  records: BorrowRecord[]
}

export const CATEGORY_LABEL: Record<DeviceCategory, string> = {
  laptop: '笔记本',
  camera: '相机',
  projector: '投影',
  instrument: '实验仪器',
  vr: 'VR 头显',
  audio: '音频设备',
}

export const STATUS_LABEL: Record<DeviceViewState, string> = {
  available: '可借',
  'in-use': '使用中',
  maintenance: '维修中',
  overdue: '逾期',
}

export const DEPTS = ['信息学院', '电子学院', '机械学院', '外语学院', '经管学院', '艺术学院'] as const
