import { useCallback, useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { DevicesProvider, useDevices } from '@/store/deviceStore'
import { ToastProvider } from '@/components/Toast'
import { Button } from '@/components/Button'
import { SheetHandle } from '@/components/SheetHandle'
import { SplitHandle } from '@/components/SplitHandle'
import { DeviceList } from '@/features/device-list/DeviceList'
import { DeviceDetail } from '@/features/device-detail/DeviceDetail'
import { Dashboard } from '@/features/dashboard/Dashboard'
import { readRaw, readSession, markSession, writeRaw } from '@/store/storage'

/** 与 Tailwind lg 断点对齐：小于 1024 时详情走底部抽屉 */
function useIsNarrow(): boolean {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    const sync = () => {
      setNarrow(mq.matches)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
    }
  }, [])
  return narrow
}

const ENTRANCE_KEY = 'entrance-played'

/**
 * 唯一授权时刻只在本次会话首次加载时播放。
 * 在模块初始化时判定一次，渲染期保持纯函数。
 */
const PLAY_ENTRANCE = (() => {
  if (readSession(ENTRANCE_KEY)) return false
  markSession(ENTRANCE_KEY)
  return true
})()

/** 入场动画播完后必须撤掉：它会一直覆盖 inline transform，导致按住翘起失效 */
const ENTRANCE_MS = 900

/** 三栏宽度：列表与看板可拖，详情自适应 */
const LIST_DEFAULT = 360
const LIST_MIN = 300
const LIST_MAX = 460
const DASH_DEFAULT = 320
const DASH_MIN = 280
const DASH_MAX = 400

const WIDTH_KEY = 'pane-widths'

interface PaneWidths {
  list: number
  dash: number
}

function loadWidths(): PaneWidths {
  const raw = readRaw(WIDTH_KEY)
  if (!raw) return { list: LIST_DEFAULT, dash: DASH_DEFAULT }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return { list: LIST_DEFAULT, dash: DASH_DEFAULT }
    const p = parsed as Partial<PaneWidths>
    return {
      list: clampWidth(p.list, LIST_MIN, LIST_MAX, LIST_DEFAULT),
      dash: clampWidth(p.dash, DASH_MIN, DASH_MAX, DASH_DEFAULT),
    }
  } catch {
    return { list: LIST_DEFAULT, dash: DASH_DEFAULT }
  }
}

function clampWidth(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

export default function App() {
  return (
    <ToastProvider>
      <DevicesProvider>
        <Workspace />
      </DevicesProvider>
    </ToastProvider>
  )
}

function Workspace() {
  const { selectedId, select, resetDemo, dataset } = useDevices()
  const [entranceDone, setEntranceDone] = useState(!PLAY_ENTRANCE)
  const [widths, setWidths] = useState<PaneWidths>(loadWidths)
  /** 拖拽中的一侧：给它盖一层玻璃，说明「这块正在变」 */
  const [resizing, setResizing] = useState<'list' | 'dash' | null>(null)
  /** 两栏宽度的 CSS 变量挂在 main 上，拖拽期间由把手直接改它 */
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (entranceDone) return
    const t = window.setTimeout(() => {
      setEntranceDone(true)
    }, ENTRANCE_MS)
    return () => {
      window.clearTimeout(t)
    }
  }, [entranceDone])

  useEffect(() => {
    writeRaw(WIDTH_KEY, JSON.stringify(widths))
  }, [widths])

  // 新建请求用自增序号表达：详情面板自己判断何时切到表单，不需要共享 mode 状态
  const [createNonce, setCreateNonce] = useState(0)
  /** 关闭请求同理：外层清不掉表单态，必须让详情面板自己退 */
  const [closeNonce, setCloseNonce] = useState(0)
  /** 窄屏同一时刻只允许一个面板，避免详情与看板叠在一起 */
  const [dashOpen, setDashOpen] = useState(false)
  /** 新建/编辑表单也需要面板可见，但它们不依赖 selectedId */
  const [formActive, setFormActive] = useState(false)

  const requestClose = useCallback(() => {
    // 清选中 + 请求详情面板退出表单态，两者缺一不可：
    // 新建表单没有选中设备，只清选中会让面板原地弹回
    select(null)
    setCloseNonce((n) => n + 1)
  }, [select])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // 面板可见 = 有选中 或 表单态；Esc 要能关掉全部来源
      if (e.key === 'Escape' && (selectedId !== null || formActive)) requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [selectedId, formActive, requestClose])

  const requestCreate = useCallback(() => {
    // 新建请求同时清除选中：否则「选中设备时关闭新建表单」的规则
    // 会在同一轮渲染里把刚打开的表单关掉
    select(null)
    setCreateNonce((n) => n + 1)
  }, [select])

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <TopBar
        onReset={() => {
          void resetDemo()
        }}
        onNew={requestCreate}
        deviceCount={dataset.devices.length}
      />

      {/* 三档结构性塌缩：≥1280 三栏 / 1024–1279 两栏 / <1024 单列 */}
      <main
        ref={mainRef}
        className="flex min-h-0 flex-1 flex-col lg:flex-row"
        style={{ '--list-w': `${String(widths.list)}px`, '--dash-w': `${String(widths.dash)}px` } as React.CSSProperties}
      >
        <aside className="relative flex min-h-0 w-full flex-col border-b border-hairline lg:w-[var(--list-w)] lg:shrink-0 lg:border-b-0">
          <DeviceList playEntrance={!entranceDone} />
          {resizing === 'list' ? <Glass /> : null}
        </aside>

        <SplitHandle
          width={widths.list}
          targetRef={mainRef}
          cssVar="--list-w"
          onCommit={(list) => {
            setWidths((prev) => ({ ...prev, list }))
          }}
          min={LIST_MIN}
          max={LIST_MAX}
          defaultWidth={LIST_DEFAULT}
          side="left"
          label="调整设备列表宽度"
          onDraggingChange={(on) => {
            setResizing(on ? 'list' : null)
          }}
        />

        <DetailPane
          open={selectedId !== null || formActive}
          covered={dashOpen}
          onClose={requestClose}
        >
          <DeviceDetail
            createNonce={createNonce}
            closeNonce={closeNonce}
            onCreate={requestCreate}
            onFormActiveChange={setFormActive}
          />
        </DetailPane>

        <SplitHandle
          width={widths.dash}
          targetRef={mainRef}
          cssVar="--dash-w"
          onCommit={(dash) => {
            setWidths((prev) => ({ ...prev, dash }))
          }}
          min={DASH_MIN}
          max={DASH_MAX}
          defaultWidth={DASH_DEFAULT}
          side="right"
          label="调整统计看板宽度"
          visibleFrom="xl"
          onDraggingChange={(on) => {
            setResizing(on ? 'dash' : null)
          }}
        />

        {/* 1280 以下折叠为底部抽屉，不硬塞第三栏 */}
        <aside
          className="relative hidden shrink-0 flex-col overflow-hidden xl:flex xl:w-[var(--dash-w)]"
          style={{ backgroundImage: 'linear-gradient(180deg, var(--color-dark-soft) 0%, var(--color-dark) 58%)' }}
        >
          {/* 顶部 1px 内高光：满幅深色块靠这一线托住上沿，不至于像被裁掉 */}
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/8" />
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
            <Dashboard />
          </div>
          {resizing === 'dash' ? <Glass dark /> : null}
        </aside>

        <MobileDashboard
          open={dashOpen}
          onToggle={() => {
            setDashOpen((v) => !v)
          }}
          onClose={() => {
            setDashOpen(false)
          }}
        />
      </main>
    </div>
  )
}

/** 拖拽时盖在正在变化的那一栏上：一层极淡的玻璃，让人知道这块正在被调 */
function Glass({ dark = false }: { dark?: boolean }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-30 backdrop-blur-[1px] ${
        dark ? 'bg-on-dark/5' : 'bg-canvas/30'
      }`}
    />
  )
}

interface DetailPaneProps {
  open: boolean
  /** 看板浮层打开时（仅 1024–1279 存在这个组合），详情整体让位 */
  covered: boolean
  onClose: () => void
  children: React.ReactNode
}

/**
 * ≥1024 是常驻详情区；以下变成底部抽屉（最高 62dvh），
 * 选中设备时自动上滑，关闭即取消选中。
 */
function DetailPane({ open, covered, onClose, children }: DetailPaneProps) {
  const paneRef = useRef<HTMLElement>(null)
  const [dragY, setDragY] = useState(0)
  /** 拖拽中关掉过渡：面板必须与手指同一帧，不能有 160ms 滞后 */
  const [dragging, setDragging] = useState(false)
  const isSheet = useIsNarrow()

  // 不再锁 body：抽屉本身可滚，背景列表也要保持可滚，
  // 「详情出现后页面滚不动」就是这么来的。焦点仍然移交到抽屉里。
  useEffect(() => {
    if (!isSheet || !open) return
    const previous = document.activeElement
    paneRef.current?.focus()
    return () => {
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [isSheet, open])

  return (
    <section
      ref={paneRef}
      tabIndex={-1}
      role="region"
      aria-label="设备详情"
      data-drop-zone
      inert={covered}
      style={dragY > 0 ? { transform: `translateY(${String(dragY)}px)` } : undefined}
      className={`min-w-0 flex-1 px-6 pb-6 pt-0 lg:overflow-y-auto lg:px-10 lg:py-9 xl:px-12 ${
        // 拖拽跟手必须无过渡；松手回弹才交给弹簧曲线
        dragging ? '' : 'transition-transform duration-[320ms] ease-[var(--ease-spring)]'
      } ${
        // 看板浮层打开时（1024–1279）详情整体让位，
        // 否则静态详情会被 fixed 看板盖住一截，看起来「几乎重合」
        covered
          ? 'hidden'
          : open
            ? 'fixed inset-x-0 bottom-0 z-30 max-h-[62dvh] overflow-y-auto rounded-t-xl bg-canvas shadow-[0_-8px_24px_rgba(20,20,19,0.12)] lg:static lg:z-auto lg:max-h-none lg:rounded-none lg:bg-transparent lg:shadow-none'
            : 'hidden lg:block'
      }`}
    >
      <div className="lg:hidden">
        <SheetHandle
          onClose={onClose}
          onDragOffset={(v) => {
            setDragY(v)
          }}
          onDraggingChange={setDragging}
        />
      </div>
      {/* 底部留出悬浮「看板」按钮的高度，避免遮挡最后一行文案 */}
      <div className="pb-16 lg:pb-0">{children}</div>
    </section>
  )
}

/** 窄屏下的看板：常驻底部按钮，展开后覆盖上滑；与详情互斥 */
function MobileDashboard({
  open,
  onToggle,
  onClose,
}: {
  open: boolean
  onToggle: () => void
  onClose: () => void
}) {
  const { selectedDevice } = useDevices()
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="press fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full bg-dark px-5 py-3 text-label font-medium text-on-dark shadow-[0_8px_24px_rgba(20,20,19,0.18)]"
      >
        {open ? '收起看板' : selectedDevice ? '看板 · 已聚焦' : '看板'}
      </button>

      {open ? (
        <div
          className={`fixed inset-x-0 bottom-0 z-40 max-h-[70dvh] overflow-y-auto rounded-t-xl bg-dark px-5 pb-16 text-on-dark ${
            dragging ? '' : 'transition-transform duration-[320ms] ease-[var(--ease-spring)]'
          }`}
          style={dragY > 0 ? { transform: `translateY(${String(dragY)}px)` } : undefined}
        >
          <SheetHandle
            onClose={onClose}
            onDark
            onDragOffset={(v) => {
              setDragY(v)
            }}
            onDraggingChange={setDragging}
          />
          <Dashboard />
        </div>
      ) : null}
    </div>
  )
}

function TopBar({
  onReset,
  onNew,
  deviceCount,
}: {
  onReset: () => void
  onNew: () => void
  deviceCount: number
}) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-hairline px-5 lg:px-6">
      <span className="font-display text-[1.5rem] font-medium leading-none tracking-tight text-ink">
        Headroom
      </span>
      <span className="hidden text-label text-muted sm:inline">校园设备借用中台</span>

      <div className="ml-auto flex items-center gap-2.5">
        <span className="tabular hidden text-label text-muted-soft md:inline">
          {deviceCount} 台在册
        </span>
        <Button variant="ghost" size="sm" onClick={onReset}>
          重置演示数据
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus size={16} strokeWidth={1.75} aria-hidden />}
          onClick={onNew}
        >
          新建设备
        </Button>
      </div>
    </header>
  )
}
