import { createPortal } from 'react-dom'
import type { DragState } from './useDragToDetail'
import type { DeviceRow } from '@/store/selectors'
import { CATEGORY_LABEL } from '@/data/types'
import { StatusBadge } from '@/components/StatusBadge'

interface DragGhostProps {
  drag: DragState | null
  row: DeviceRow | undefined
  /** 跟手位置由 rAF 直接写进 DOM，这里只提供初始位置 */
  ghostRef: React.RefObject<HTMLDivElement | null>
}

/** 跟随指针的设备卡。用 portal 挂到 body，避免被列表的滚动容器裁掉 */
export function DragGhost({ drag, row, ghostRef }: DragGhostProps) {
  if (drag === null || !row) return null

  return createPortal(
    <div
      ref={ghostRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-50 w-[300px] rounded-lg border border-hairline bg-surface px-3.5 py-2.5 shadow-[0_12px_32px_rgba(20,20,19,0.18)] will-change-transform"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[13px] font-medium text-ink">{row.name}</span>
        <StatusBadge state={row.viewState} compact />
      </div>
      <span className="tabular mt-1 block truncate text-[11px] text-muted-soft">
        {row.code} · {CATEGORY_LABEL[row.category]}
      </span>
    </div>,
    document.body,
  )
}
