interface SkeletonProps {
  className?: string
  /** 行高与真实内容一致，避免加载完成时跳动 */
  lines?: number
}

const PULSE = 'animate-[skeleton-pulse_1.6s_ease-in-out_infinite] rounded-sm bg-hairline-soft motion-reduce:animate-none'

export function Skeleton({ className = '', lines = 1 }: SkeletonProps) {
  return (
    <div className={`flex flex-col gap-2 ${className}`} aria-hidden role="presentation">
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className={`h-3 ${PULSE}`}
          style={{ width: i === lines - 1 && lines > 1 ? '62%' : '100%' }}
        />
      ))}
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex h-[72px] items-center gap-3 border-b border-hairline-soft px-5" aria-hidden>
      <div className={`size-8 shrink-0 ${PULSE}`} />
      <div className="min-w-0 flex-1 space-y-2">
        <div className={`h-3 w-2/3 ${PULSE}`} />
        <div className={`h-2.5 w-1/3 ${PULSE}`} />
      </div>
      <div className={`h-5 w-14 shrink-0 rounded-full ${PULSE}`} />
    </div>
  )
}
