import { createPortal } from 'react-dom'
import type { DragState } from './useDragToDetail'
import type { DeviceRow } from '@/store/selectors'
import { CATEGORY_LABEL } from '@/data/types'
import { StatusBadge } from '@/components/StatusBadge'

interface DragGhostProps {
  drag: DragState | null
  row: DeviceRow | undefined
}

/** 跟随指针的设备卡。用 portal 挂到 body，避免被列表的滚动容器裁掉 */
export function DragGhost({ drag, row }: DragGhostProps) {
  if (drag === null || !row) return null

  return createPortal(
    <div
      aria-hidden
      className="pointer-events-none fixed z-50 w-[300px] -translate-y-1/2 rounded-lg border border-hairline bg-surface px-3.5 py-2.5 shadow-[0_12px_32px_rgba(20,20,19,0.18)]"
      style={{ left: drag.x + 14, top: drag.y }}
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
