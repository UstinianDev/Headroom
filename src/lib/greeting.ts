export type GreetingSlot = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'evening'

/**
 * 按小时划分问候语。边界取自然语感：
 * 0–5 凌晨、5–9 早上、9–12 中午前、12–18 下午、18–24 晚上。
 */
export function greetingSlot(hour: number): GreetingSlot {
  if (hour < 5) return 'dawn'
  if (hour < 9) return 'morning'
  if (hour < 12) return 'noon'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

const COPY: Record<GreetingSlot, string> = {
  dawn: '凌晨好',
  morning: '早上好',
  noon: '中午好',
  afternoon: '下午好',
  evening: '晚上好',
}

export function greeting(hour: number): string {
  return `${COPY[greetingSlot(hour)]}，想看设备吗`
}
