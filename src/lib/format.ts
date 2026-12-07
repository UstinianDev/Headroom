const DAY = 86_400_000

export function formatDate(iso: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${String(d.getMonth() + 1)} 月 ${String(d.getDate())} 日`
}

export function formatPrice(value: number): string {
  return `¥${value.toLocaleString('zh-CN')}`
}

export function relativeDays(iso: string | null, nowMs: number = Date.now()): string {
  if (!iso) return '未借出过'
  const diff = nowMs - new Date(iso).getTime()
  const days = Math.floor(diff / DAY)
  if (days <= 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 30) return `${String(days)} 天前`
  if (days < 365) return `${String(Math.floor(days / 30))} 个月前`
  return `${String(Math.floor(days / 365))} 年前`
}

