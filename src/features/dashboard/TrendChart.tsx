import { useId } from 'react'
import type { DeviceCategory, DeviceDataset } from '@/data/types'
import { trend7d } from '@/store/selectors'

interface TrendChartProps {
  dataset: DeviceDataset
  focusCategory: DeviceCategory | null
  nowMs: number
}

const W = 280
const H = 76
const PAD_X = 6
const PAD_TOP = 8
const PAD_BOTTOM = 14

/** 联动第三层：趋势图数据源随聚焦类别切换，不是只换个颜色 */
export function TrendChart({ dataset, focusCategory, nowMs }: TrendChartProps) {
  const gradientId = useId()
  const points = trend7d(dataset, focusCategory, nowMs)
  const max = Math.max(...points.map((p) => p.count), 1)
  const stepX = (W - PAD_X * 2) / (points.length - 1)

  const coords = points.map((p, i) => ({
    x: PAD_X + i * stepX,
    y: PAD_TOP + (1 - p.count / max) * (H - PAD_TOP - PAD_BOTTOM),
    count: p.count,
    day: p.day,
  }))

  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${String(c.x)},${String(c.y)}`).join(' ')
  const area = `${line} L${String(coords.at(-1)?.x ?? W)},${String(H - PAD_BOTTOM)} L${String(PAD_X)},${String(H - PAD_BOTTOM)} Z`
  const last = coords.at(-1)

  return (
    <section className="border-t border-white/6 pt-4">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-dark-soft">
          近 7 日借出
        </h3>
        <span className="tabular text-[11px] text-on-dark-soft">共 {points.reduce((s, p) => s + p.count, 0)} 次</span>
      </div>

      <svg
        viewBox={`0 0 ${String(W)} ${String(H)}`}
        className="mt-2 w-full"
        role="img"
        aria-label={`近 7 日借出趋势，最高 ${String(max)} 次`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <line
          x1={PAD_X}
          y1={H - PAD_BOTTOM}
          x2={W - PAD_X}
          y2={H - PAD_BOTTOM}
          stroke="rgba(255,255,255,0.08)"
        />

        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {last ? (
          <>
            <circle cx={last.x} cy={last.y} r="2.5" fill="var(--color-primary)" />
            <circle cx={last.x} cy={last.y} r="5.5" fill="var(--color-primary)" fillOpacity="0.18" />
          </>
        ) : null}

        {coords.map((c) => (
          <text
            key={c.day}
            x={c.x}
            y={H - 3}
            textAnchor="middle"
            className="tabular"
            fontSize="7"
            fill="rgba(160,157,150,0.9)"
          >
            {c.day.slice(5).replace('-', '/')}
          </text>
        ))}
      </svg>
    </section>
  )
}
