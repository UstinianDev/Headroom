import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PackageSearch, SearchX } from 'lucide-react'
import type { DeviceViewState } from '@/data/types'
import { useDevices } from '@/store/deviceStore'
import { applyFilters, EMPTY_FILTER, toRows } from '@/store/selectors'
import type { DeviceRow, FilterState } from '@/store/selectors'
import { SkeletonRow } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { useNow } from '@/lib/clock'
import { moveItem } from '@/lib/reorder'
import { readRaw, writeRaw } from '@/store/storage'
import { DeviceFilters } from './DeviceFilters'
import { DeviceRowItem } from './DeviceRow'
import { isPointInside, useDragToDetail } from './useDragToDetail'
import { useEdgeAutoScroll, useRowGap } from './useRowGap'
import { DragGhost } from './DragGhost'

/** 首屏落位参与的行数上限：再多就不像一次动作，像一次加载 */
const ENTER_ROWS = 8

const SORT_KEY = 'sort-mode'
const SORT_MODES = ['recent', 'price', 'borrowCount', 'name', 'custom'] as const

/** 排序模式也落库：手动排完刷新回来仍该是手动顺序 */
function loadSortMode(): FilterState['sort'] {
  const raw = readRaw(SORT_KEY)
  const found = SORT_MODES.find((m) => m === raw)
  return found ?? EMPTY_FILTER.sort
}

interface DeviceListProps {
  playEntrance: boolean
}

type RowHandler = ReturnType<typeof useDragToDetail>['handler']

export function DeviceList({ playEntrance }: DeviceListProps) {
  const { phase, dataset, selectedId, select, reorderDevices, errorMessage } = useDevices()
  // 排序模式落库：手动排完顺序刷新后还在，否则用户会以为拖动没保存
  const [filter, setFilter] = useState<FilterState>(() => ({
    ...EMPTY_FILTER,
    sort: loadSortMode(),
  }))
  const listRef = useRef<HTMLDivElement>(null)
  const { gapAt, gapTop } = useRowGap(listRef)
  const { autoScroll, stopAutoScroll } = useEdgeAutoScroll(listRef)
  const visibleRef = useRef<readonly DeviceRow[]>([])

  const handleDrop = useCallback(
    (deviceId: string, intent: { kind: 'detail' } | { kind: 'reorder'; gap: number }) => {
      if (intent.kind === 'detail') {
        select(deviceId)
        return
      }
      // 缝隙是「可见顺序」里的下标，先按可见顺序挪，再整体写回 devices
      const ids = visibleRef.current.map((r) => r.id)
      const from = ids.indexOf(deviceId)
      if (from < 0) return
      void reorderDevices(moveItem(ids, from, intent.gap))
      // 手动排完自动切到手动顺序，否则用户看不到自己刚拖的结果
      setFilter((prev) => (prev.sort === 'custom' ? prev : { ...prev, sort: 'custom' }))
    },
    [reorderDevices, select],
  )

  const { drag, dragGap, pressedId, ghostRef, handler } = useDragToDetail({
    onDrop: (id, intent) => {
      stopAutoScroll()
      handleDrop(id, intent)
    },
    onSelect: select,
    // 桌面端主界面是「设备详情」区域，拖动必须落到它上面才算数
    isDetailTarget: (x, y) => isPointInside(document.querySelector('[data-drop-zone]'), x, y),
    gapAt,
    autoScroll,
  })

  const now = useNow()
  const rows = useMemo(() => toRows(dataset, now), [dataset, now])
  const visible = useMemo(() => applyFilters(rows, filter), [rows, filter])
  useEffect(() => {
    visibleRef.current = visible
  }, [visible])

  useEffect(() => {
    writeRaw(SORT_KEY, filter.sort)
  }, [filter.sort])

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

  // 插入线画在滚动容器内部：位置取行的 offsetTop，随内容一起滚动，不会因滚动而错位
  const lineY = dragGap === null ? null : gapTop(dragGap)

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
        className="relative min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-inset"
      >
        <ListBody
          phase={phase}
          visible={visible}
          allCount={rows.length}
          filter={filter}
          onClearFilter={() => {
            setFilter({ ...filter, categories: [], state: null, keyword: '' })
          }}
          selectedId={selectedId}
          playEntrance={playEntrance}
          draggingId={drag?.deviceId ?? null}
          pressedId={pressedId}
          handler={handler}
        />

        {/* 插入线：拖到哪条缝，线就贴在哪；首行上方与末行下方同样有落点 */}
        {lineY !== null ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 z-20"
            style={{ top: lineY }}
          >
            <div className="relative h-0.5 bg-primary">
              <span className="absolute -left-0.5 top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary" />
              <span className="absolute -right-0.5 top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary" />
            </div>
          </div>
        ) : null}
      </div>

      <OverdueHint rows={visible} />

      <DragGhost
        drag={drag}
        row={drag === null ? undefined : visible.find((r) => r.id === drag.deviceId)}
        ghostRef={ghostRef}
        reordering={dragGap !== null}
      />
    </>
  )
}

interface ListBodyProps {
  phase: 'loading' | 'ready' | 'error'
  visible: DeviceRow[]
  allCount: number
  filter: FilterState
  onClearFilter: () => void
  selectedId: string | null
  playEntrance: boolean
  draggingId: string | null
  pressedId: string | null
  handler: RowHandler
}

/** 列表主体：骨架 / 空态 / 行，三种形态只在这里分叉 */
function ListBody({
  phase,
  visible,
  allCount,
  filter,
  onClearFilter,
  selectedId,
  playEntrance,
  draggingId,
  pressedId,
  handler,
}: ListBodyProps) {
  if (phase === 'loading') {
    return (
      <>
        {Array.from({ length: 6 }, (_, i) => (
          <SkeletonRow key={i} />
        ))}
      </>
    )
  }

  if (visible.length === 0) {
    const empty = allCount === 0
    return (
      <EmptyState
        icon={
          filter.keyword.trim().length > 0 ? (
            <SearchX size={24} strokeWidth={1.5} aria-hidden />
          ) : (
            <PackageSearch size={24} strokeWidth={1.5} aria-hidden />
          )
        }
        title={empty ? '还没有任何设备' : '这组筛选没有结果'}
        description={
          empty
            ? '新建第一台设备，余量从这里开始累积。'
            : '换个类别或状态试试，也可以直接清除筛选。'
        }
        actionLabel={empty ? undefined : '清除筛选'}
        onAction={onClearFilter}
      />
    )
  }

  return (
    <>
      {visible.map((row, i) => (
        <div key={row.id} id={`row-${row.id}`} data-gap-index={i}>
          <DeviceRowItem
            row={row}
            selected={row.id === selectedId}
            entering={playEntrance && i < ENTER_ROWS}
            enterDelay={i * 40}
            dragging={draggingId === row.id}
            pressed={pressedId === row.id}
            handler={handler}
          />
        </div>
      ))}
    </>
  )
}

function OverdueHint({ rows }: { rows: readonly { viewState: DeviceViewState }[] }) {
  const overdue = rows.filter((r) => r.viewState === 'overdue').length
  const available = rows.filter((r) => r.viewState === 'available').length
  return (
    <div className="flex items-center gap-3 border-t border-hairline-soft px-5 py-3 text-label text-muted-soft">
      <span className="tabular">{available} 台可借</span>
      <span aria-hidden className="h-3 w-px bg-hairline" />
      <span className={`tabular ${overdue > 0 ? 'text-overdue' : ''}`}>{overdue} 台逾期</span>
    </div>
  )
}
