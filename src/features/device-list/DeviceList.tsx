import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PackageSearch, SearchX } from 'lucide-react'
import type { DeviceViewState } from '@/data/types'
import { useDevices } from '@/store/deviceStore'
import {
  applyFilters,
  EMPTY_FILTER,
  toRows,
} from '@/store/selectors'
import type { FilterState } from '@/store/selectors'
import { SkeletonRow } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { useNow } from '@/lib/clock'
import { DeviceFilters } from './DeviceFilters'
import { DeviceRowItem } from './DeviceRow'
import { isPointInside, useDragToDetail } from './useDragToDetail'
import { DragGhost } from './DragGhost'

/** 首屏落位参与的行数上限：再多就不像一次动作，像一次加载 */
const ENTER_ROWS = 8

interface DeviceListProps {
  playEntrance: boolean
}

export function DeviceList({ playEntrance }: DeviceListProps) {
  const { phase, dataset, selectedId, select, errorMessage } = useDevices()
  const { drag, pressedId, ghostRef, handler } = useDragToDetail({
    onDrop: select,
    onSelect: select,
    // 桌面端主界面是「设备详情」区域，拖动必须落到它上面才算数
    isDropTarget: (x, y) =>
      isPointInside(document.querySelector('[data-drop-zone]'), x, y),
  })
  const [filter, setFilter] = useState<FilterState>(EMPTY_FILTER)
  const listRef = useRef<HTMLDivElement>(null)

  const now = useNow()
  const rows = useMemo(() => toRows(dataset, now), [dataset, now])
  const visible = useMemo(() => applyFilters(rows, filter), [rows, filter])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (visible.length === 0) return
      const idx = visible.findIndex((r) => r.id === selectedId)
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        const next = visible[Math.min(idx + 1, visible.length - 1)]
        if (next) select(next.id)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        const next = idx <= 0 ? visible[0] : visible[idx - 1]
        if (next) select(next.id)
      } else if (e.key === 'Escape') {
        select(null)
      }
    },
    [visible, selectedId, select],
  )

  useEffect(() => {
    if (selectedId === null) return
    const el = listRef.current?.querySelector(`[data-device-id="${selectedId}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [selectedId])

  if (phase === 'error') {
    return (
      <div className="p-4">
        <EmptyState
          title="列表没加载出来"
          description={errorMessage ?? '刷新页面再试一次，数据不会丢。'}
        />
      </div>
    )
  }

  return (
    <>
      <DeviceFilters
        filter={filter}
        onChange={setFilter}
        resultCount={visible.length}
        totalCount={rows.length}
      />

      <div
        ref={listRef}
        role="listbox"
        tabIndex={0}
        aria-label="设备列表"
        aria-activedescendant={selectedId ? `row-${selectedId}` : undefined}
        onKeyDown={handleKeyDown}
        className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-inset"
      >
        {phase === 'loading' ? (
          Array.from({ length: 6 }, (_, i) => <SkeletonRow key={i} />)
        ) : visible.length === 0 ? (
          <EmptyState
            icon={filter.keyword.trim().length > 0 ? <SearchX className="size-6" /> : <PackageSearch className="size-6" />}
            title={rows.length === 0 ? '还没有任何设备' : '这组筛选没有结果'}
            description={
              rows.length === 0
                ? '新建第一台设备，余量从这里开始累积。'
                : '换个类别或状态试试，也可以直接清除筛选。'
            }
            actionLabel={rows.length === 0 ? undefined : '清除筛选'}
            onAction={() => {
              setFilter({ ...filter, categories: [], state: null, keyword: '' })
            }}
          />
        ) : (
          visible.length > 0 &&
          visible.map((row, i) => (
            <div key={row.id} id={`row-${row.id}`}>
              <DeviceRowItem
                row={row}
                selected={row.id === selectedId}
                entering={playEntrance && i < ENTER_ROWS}
                enterDelay={i * 40}
                dragging={drag?.deviceId === row.id}
                pressed={pressedId === row.id}
                dragHandler={{
                  onPointerDown: (e) => {
                    handler.onPointerDown(e, row.id)
                  },
                  onPointerMove: handler.onPointerMove,
                  onPointerUp: handler.onPointerUp,
                  onPointerCancel: handler.onPointerCancel,
                  onClick: (e) => {
                    handler.onClick(e, row.id)
                  },
                }}
              />
            </div>
          ))
        )}
      </div>

      <OverdueHint rows={visible} />

      <DragGhost
        drag={drag}
        row={drag === null ? undefined : visible.find((r) => r.id === drag.deviceId)}
        ghostRef={ghostRef}
      />
    </>
  )
}

function OverdueHint({ rows }: { rows: readonly { viewState: DeviceViewState }[] }) {
  const overdue = rows.filter((r) => r.viewState === 'overdue').length
  const available = rows.filter((r) => r.viewState === 'available').length
  return (
    <div className="flex items-center gap-3 border-t border-hairline px-4 py-2.5 text-[12px] text-muted-soft">
      <span className="tabular">{available} 台可借</span>
      <span aria-hidden className="h-2.5 w-px bg-hairline" />
      <span className={`tabular ${overdue > 0 ? 'text-overdue' : ''}`}>{overdue} 台逾期</span>
    </div>
  )
}
