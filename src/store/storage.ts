const PREFIX = 'headroom'

export function readRaw(key: string): string | null {
  try {
    return globalThis.localStorage.getItem(`${PREFIX}:${key}`)
  } catch {
    return null
  }
}

export function writeRaw(key: string, value: string): void {
  try {
    globalThis.localStorage.setItem(`${PREFIX}:${key}`, value)
  } catch {
    /* 隐私模式或配额满时静默降级为内存态 */
  }
}

export function removeRaw(key: string): void {
  try {
    globalThis.localStorage.removeItem(`${PREFIX}:${key}`)
  } catch {
    /* 同上 */
  }
}

/** 会话级标记：控制「唯一授权时刻」只播放一次 */
export function readSession(key: string): boolean {
  try {
    return globalThis.sessionStorage.getItem(`${PREFIX}:${key}`) === '1'
  } catch {
    return true
  }
}

export function markSession(key: string): void {
  try {
    globalThis.sessionStorage.setItem(`${PREFIX}:${key}`, '1')
  } catch {
    /* 无会话存储时视为已播放，不再重放 */
  }
}
