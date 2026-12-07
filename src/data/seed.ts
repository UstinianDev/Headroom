import type { BorrowRecord, Device, DeviceCategory, DeviceDataset, DeviceStatus } from './types'

/**
 * 种子数据用「相对今天的天数偏移」表达日期，保证任何时候打开都像刚刚发生过。
 * 正数 = N 天前，负数 = N 天后。
 */
interface SeedBorrow {
  borrower: string
  dept: string
  /** 借出：几天前 */
  borrowed: number
  /** 应还：几天前（负数为未来） */
  due: number
  /** 归还：几天前（null = 未归还） */
  returned: number | null
}

interface SeedDevice {
  id: string
  code: string
  name: string
  category: DeviceCategory
  status: DeviceStatus
  location: string
  owner: string
  /** 购入：几天前 */
  purchased: number
  price: number
  borrows: SeedBorrow[]
}

const DAY = 86_400_000

function isoAt(now: number, daysAgo: number): string {
  return new Date(now - daysAgo * DAY).toISOString().slice(0, 10)
}

const SEED: SeedDevice[] = [
  // 相机 6 台
  {
    id: 'dev_01',
    code: 'HR-CAM-014',
    name: '索尼 A7M4 机身',
    category: 'camera',
    status: 'in-use',
    location: '信息楼 302',
    owner: '陈默',
    purchased: 620,
    price: 16800,
    borrows: [
      { borrower: '林一帆', dept: '信息学院', borrowed: 24, due: 14, returned: 15 },
      { borrower: '周雨桐', dept: '艺术学院', borrowed: 10, due: 2, returned: null },
    ],
  },
  {
    id: 'dev_02',
    code: 'HR-CAM-015',
    name: '佳能 R6 机身',
    category: 'camera',
    status: 'in-use',
    location: '信息楼 302',
    owner: '陈默',
    purchased: 480,
    price: 15200,
    borrows: [
      { borrower: '许之遥', dept: '经管学院', borrowed: 31, due: 21, returned: 22 },
      { borrower: '何思远', dept: '机械学院', borrowed: 6, due: -5, returned: null },
    ],
  },
  {
    id: 'dev_03',
    code: 'HR-CAM-016',
    name: '大疆 RS3 稳定器',
    category: 'camera',
    status: 'available',
    location: '信息楼 302',
    owner: '陈默',
    purchased: 300,
    price: 3499,
    borrows: [{ borrower: '姚可欣', dept: '艺术学院', borrowed: 18, due: 8, returned: 11 }],
  },
  {
    id: 'dev_04',
    code: 'HR-CAM-017',
    name: '尼康 Z6 机身',
    category: 'camera',
    status: 'in-use',
    location: '艺术楼 108',
    owner: '徐岚',
    purchased: 900,
    price: 12900,
    borrows: [
      { borrower: '沈知非', dept: '外语学院', borrowed: 40, due: 30, returned: 31 },
      { borrower: '曾宁', dept: '信息学院', borrowed: 8, due: -15, returned: null },
    ],
  },
  {
    id: 'dev_05',
    code: 'HR-CAM-018',
    name: '曼富图 190 三脚架',
    category: 'camera',
    status: 'available',
    location: '艺术楼 108',
    owner: '徐岚',
    purchased: 1100,
    price: 1280,
    borrows: [{ borrower: '周雨桐', dept: '艺术学院', borrowed: 26, due: 16, returned: 17 }],
  },
  {
    id: 'dev_06',
    code: 'HR-CAM-019',
    name: '爱图仕 120D 补光灯',
    category: 'camera',
    status: 'in-use',
    location: '艺术楼 108',
    owner: '徐岚',
    purchased: 210,
    price: 3200,
    borrows: [
      { borrower: '何思远', dept: '机械学院', borrowed: 45, due: 35, returned: 36 },
      { borrower: '林一帆', dept: '信息学院', borrowed: 3, due: -9, returned: null },
    ],
  },

  // 笔记本 5 台
  {
    id: 'dev_07',
    code: 'HR-LAP-001',
    name: 'MacBook Pro 14 M3',
    category: 'laptop',
    status: 'in-use',
    location: '信息楼 401',
    owner: '周礼',
    purchased: 260,
    price: 16999,
    borrows: [
      { borrower: '沈知非', dept: '外语学院', borrowed: 60, due: 50, returned: 51 },
      { borrower: '许之遥', dept: '经管学院', borrowed: 4, due: -3, returned: null },
    ],
  },
  {
    id: 'dev_08',
    code: 'HR-LAP-002',
    name: 'ThinkPad X1 Carbon',
    category: 'laptop',
    status: 'available',
    location: '信息楼 401',
    owner: '周礼',
    purchased: 540,
    price: 11499,
    borrows: [{ borrower: '姚可欣', dept: '艺术学院', borrowed: 33, due: 23, returned: 25 }],
  },
  {
    id: 'dev_09',
    code: 'HR-LAP-003',
    name: 'Dell XPS 15',
    category: 'laptop',
    status: 'in-use',
    location: '电子楼 B107',
    owner: '李芃',
    purchased: 780,
    price: 13500,
    borrows: [
      { borrower: '曾宁', dept: '信息学院', borrowed: 52, due: 42, returned: 43 },
      { borrower: '周雨桐', dept: '艺术学院', borrowed: 19, due: 5, returned: null },
    ],
  },
  {
    id: 'dev_10',
    code: 'HR-LAP-004',
    name: 'MacBook Air 13 M2',
    category: 'laptop',
    status: 'available',
    location: '电子楼 B107',
    owner: '李芃',
    purchased: 390,
    price: 8999,
    borrows: [{ borrower: '何思远', dept: '机械学院', borrowed: 12, due: 2, returned: 4 }],
  },
  {
    id: 'dev_11',
    code: 'HR-LAP-005',
    name: 'Surface Laptop 6',
    category: 'laptop',
    status: 'maintenance',
    location: '电子楼 B107',
    owner: '李芃',
    purchased: 430,
    price: 9888,
    borrows: [{ borrower: '林一帆', dept: '信息学院', borrowed: 28, due: 18, returned: 19 }],
  },

  // 投影 5 台
  {
    id: 'dev_12',
    code: 'HR-PRJ-001',
    name: '爱普生 CB-X06',
    category: 'projector',
    status: 'available',
    location: '机械楼 204',
    owner: '何洲',
    purchased: 1000,
    price: 3599,
    borrows: [{ borrower: '沈知非', dept: '外语学院', borrowed: 21, due: 11, returned: 14 }],
  },
  {
    id: 'dev_13',
    code: 'HR-PRJ-002',
    name: '明基 MH560',
    category: 'projector',
    status: 'in-use',
    location: '机械楼 204',
    owner: '何洲',
    purchased: 660,
    price: 4299,
    borrows: [
      { borrower: '许之遥', dept: '经管学院', borrowed: 55, due: 45, returned: 46 },
      { borrower: '姚可欣', dept: '艺术学院', borrowed: 7, due: -12, returned: null },
    ],
  },
  {
    id: 'dev_14',
    code: 'HR-PRJ-003',
    name: '索尼 VPL-CX120',
    category: 'projector',
    status: 'available',
    location: '机械楼 204',
    owner: '何洲',
    purchased: 1450,
    price: 6800,
    borrows: [{ borrower: '周雨桐', dept: '艺术学院', borrowed: 48, due: 38, returned: 40 }],
  },
  {
    id: 'dev_15',
    code: 'HR-PRJ-004',
    name: '极米 H6',
    category: 'projector',
    status: 'maintenance',
    location: '图书馆 5F 器材室',
    owner: '沈隅',
    purchased: 200,
    price: 5499,
    borrows: [{ borrower: '曾宁', dept: '信息学院', borrowed: 15, due: 5, returned: 6 }],
  },
  {
    id: 'dev_16',
    code: 'HR-PRJ-005',
    name: '爱普生 EB-1795F',
    category: 'projector',
    status: 'available',
    location: '图书馆 5F 器材室',
    owner: '沈隅',
    purchased: 820,
    price: 8299,
    borrows: [{ borrower: '何思远', dept: '机械学院', borrowed: 37, due: 27, returned: 28 }],
  },

  // 实验仪器 5 台
  {
    id: 'dev_17',
    code: 'HR-INS-001',
    name: '泰克 TBS1102 示波器',
    category: 'instrument',
    status: 'in-use',
    location: '电子楼 B210',
    owner: '李芃',
    purchased: 1300,
    price: 6800,
    borrows: [
      { borrower: '林一帆', dept: '信息学院', borrowed: 62, due: 52, returned: 53 },
      { borrower: '沈知非', dept: '外语学院', borrowed: 11, due: -20, returned: null },
    ],
  },
  {
    id: 'dev_18',
    code: 'HR-INS-002',
    name: 'R&S FPC1500 频谱仪',
    category: 'instrument',
    status: 'available',
    location: '电子楼 B210',
    owner: '李芃',
    purchased: 700,
    price: 26800,
    borrows: [{ borrower: '许之遥', dept: '经管学院', borrowed: 29, due: 19, returned: 20 }],
  },
  {
    id: 'dev_19',
    code: 'HR-INS-003',
    name: '拓竹 X1C 3D 打印机',
    category: 'instrument',
    status: 'in-use',
    location: '机械楼 106',
    owner: '何洲',
    purchased: 240,
    price: 9999,
    borrows: [
      { borrower: '姚可欣', dept: '艺术学院', borrowed: 34, due: 24, returned: 25 },
      { borrower: '何思远', dept: '机械学院', borrowed: 9, due: -7, returned: null },
    ],
  },
  {
    id: 'dev_20',
    code: 'HR-INS-004',
    name: '激光雕刻机',
    category: 'instrument',
    status: 'maintenance',
    location: '机械楼 106',
    owner: '何洲',
    purchased: 1100,
    price: 15900,
    borrows: [{ borrower: '曾宁', dept: '信息学院', borrowed: 42, due: 32, returned: 33 }],
  },
  {
    id: 'dev_21',
    code: 'HR-INS-005',
    name: '福禄克 87V 万用表',
    category: 'instrument',
    status: 'in-use',
    location: '电子楼 B210',
    owner: '李芃',
    purchased: 920,
    price: 3280,
    borrows: [
      { borrower: '周雨桐', dept: '艺术学院', borrowed: 58, due: 48, returned: 49 },
      { borrower: '林一帆', dept: '信息学院', borrowed: 25, due: 11, returned: null },
    ],
  },

  // 音频 4 台
  {
    id: 'dev_22',
    code: 'HR-AUD-001',
    name: '舒尔 SM58 话筒 ×2',
    category: 'audio',
    status: 'available',
    location: '艺术楼 108',
    owner: '徐岚',
    purchased: 480,
    price: 1680,
    borrows: [{ borrower: '何思远', dept: '机械学院', borrowed: 23, due: 13, returned: 16 }],
  },
  {
    id: 'dev_23',
    code: 'HR-AUD-002',
    name: 'Rode Wireless GO II',
    category: 'audio',
    status: 'in-use',
    location: '艺术楼 108',
    owner: '徐岚',
    purchased: 320,
    price: 2499,
    borrows: [
      { borrower: '沈知非', dept: '外语学院', borrowed: 41, due: 31, returned: 32 },
      { borrower: '许之遥', dept: '经管学院', borrowed: 5, due: -2, returned: null },
    ],
  },
  {
    id: 'dev_24',
    code: 'HR-AUD-003',
    name: 'Focusrite 2i2 声卡',
    category: 'audio',
    status: 'available',
    location: '图书馆 5F 器材室',
    owner: '沈隅',
    purchased: 640,
    price: 1499,
    borrows: [{ borrower: '姚可欣', dept: '艺术学院', borrowed: 16, due: 6, returned: 8 }],
  },
  {
    id: 'dev_25',
    code: 'HR-AUD-004',
    name: 'JBL EON615 音响',
    category: 'audio',
    status: 'available',
    location: '图书馆 5F 器材室',
    owner: '沈隅',
    purchased: 1500,
    price: 5800,
    borrows: [{ borrower: '曾宁', dept: '信息学院', borrowed: 47, due: 37, returned: 39 }],
  },

  // VR 3 台
  {
    id: 'dev_26',
    code: 'HR-VR-001',
    name: 'Meta Quest 3',
    category: 'vr',
    status: 'in-use',
    location: '信息楼 505',
    owner: '周礼',
    purchased: 180,
    price: 3899,
    borrows: [
      { borrower: '林一帆', dept: '信息学院', borrowed: 36, due: 26, returned: 27 },
      { borrower: '周雨桐', dept: '艺术学院', borrowed: 2, due: -4, returned: null },
    ],
  },
  {
    id: 'dev_27',
    code: 'HR-VR-002',
    name: 'HTC Vive Focus 3',
    category: 'vr',
    status: 'available',
    location: '信息楼 505',
    owner: '周礼',
    purchased: 720,
    price: 9800,
    borrows: [{ borrower: '何思远', dept: '机械学院', borrowed: 20, due: 10, returned: 12 }],
  },
  {
    id: 'dev_28',
    code: 'HR-VR-003',
    name: 'Pico 4 Ultra',
    category: 'vr',
    status: 'available',
    location: '信息楼 505',
    owner: '周礼',
    purchased: 150,
    price: 4599,
    borrows: [{ borrower: '许之遥', dept: '经管学院', borrowed: 14, due: 4, returned: 5 }],
  },
]

export function buildSeed(nowMs: number = Date.now()): DeviceDataset {
  const devices: Device[] = []
  const records: BorrowRecord[] = []
  let recordSeq = 0

  for (const seed of SEED) {
    if (seed.borrows.length === 0) continue

    for (const b of seed.borrows) {
      recordSeq += 1
      records.push({
        id: `br_${String(recordSeq).padStart(4, '0')}`,
        deviceId: seed.id,
        borrower: b.borrower,
        dept: b.dept,
        borrowedAt: isoAt(nowMs, b.borrowed),
        dueAt: isoAt(nowMs, b.due),
        returnedAt: b.returned === null ? null : isoAt(nowMs, b.returned),
      })
    }

    const active = seed.borrows.find((b) => b.returned === null)
    const latest = seed.borrows.reduce((acc, b) => (b.borrowed < acc.borrowed ? b : acc))

    devices.push({
      id: seed.id,
      code: seed.code,
      name: seed.name,
      category: seed.category,
      status: seed.status,
      location: seed.location,
      owner: seed.owner,
      purchasedAt: isoAt(nowMs, seed.purchased),
      price: seed.price,
      borrowCount: seed.borrows.length,
      lastBorrowedAt: isoAt(nowMs, (active ?? latest).borrowed),
    })
  }

  return { devices, records }
}
