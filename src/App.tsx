import { useCallback, useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { DevicesProvider, useDevices } from '@/store/deviceStore'
import { ToastProvider } from '@/components/Toast'
import { Button } from '@/components/Button'
import { SheetHandle } from '@/components/SheetHandle'
import { DeviceList } from '@/features/device-list/DeviceList'
import { DeviceDetail } from '@/features/device-detail/DeviceDetail'
import { Dashboard } from '@/features/dashboard/Dashboard'
import { readSession, markSession } from '@/store/storage'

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

  useEffect(() => {
    if (entranceDone) return
    const t = window.setTimeout(() => {
      setEntranceDone(true)
    }, ENTRANCE_MS)
    return () => {
      window.clearTimeout(t)
    }
  }, [entranceDone])
  // 新建请求用自增序号表达：详情面板自己判断何时切到表单，不需要共享 mode 状态
  const [createNonce, setCreateNonce] = useState(0)
  /** 窄屏同一时刻只允许一个面板，避免详情与看板叠在一起 */
  const [dashOpen, setDashOpen] = useState(false)
  /** 新建/编辑表单也需要面板可见，但它们不依赖 selectedId */
  const [formActive, setFormActive] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedId !== null) select(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [selectedId, select])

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
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className="flex min-h-0 w-full flex-col border-b border-hairline lg:w-[340px] lg:shrink-0 lg:border-b-0 lg:border-r xl:w-[360px]">
          <DeviceList playEntrance={!entranceDone} />
        </aside>

        <DetailPane
          open={selectedId !== null || formActive}
          covered={dashOpen}
          onClose={() => {
            select(null)
          }}
        >
          <DeviceDetail
            createNonce={createNonce}
            onCreate={requestCreate}
            onFormActiveChange={setFormActive}
          />
        </DetailPane>

        {/* 1280 以下折叠为底部抽屉，不硬塞第三栏 */}
        <aside className="hidden w-[320px] shrink-0 overflow-y-auto bg-dark px-5 py-6 xl:block">
          <Dashboard />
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

interface DetailPaneProps {
  open: boolean
  /** 看板浮层打开时（仅 1024–1279 存在这个组合），详情整体让位 */
  covered: boolean
  onClose: () => void
  children: React.ReactNode
}

/**
 * ≥1024 是常驻详情区；以下变成底部抽屉（最高 85dvh），
 * 选中设备时自动上滑，关闭即取消选中。
 */
function DetailPane({ open, covered, onClose, children }: DetailPaneProps) {
  const paneRef = useRef<HTMLElement>(null)
  const [dragY, setDragY] = useState(0)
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
      className={`min-w-0 flex-1 px-5 pb-6 pt-0 transition-transform duration-160 ease-out lg:overflow-y-auto lg:px-8 lg:py-8 xl:px-10 ${
        // 看板浮层打开时（1024–1279）详情整体让位，
        // 否则静态详情会被 fixed 看板盖住一截，看起来「几乎重合」
        covered
          ? 'hidden'
          : open
            ? 'fixed inset-x-0 bottom-0 z-30 max-h-[62dvh] overflow-y-auto rounded-t-xl border-t border-hairline bg-canvas shadow-[0_-8px_24px_rgba(20,20,19,0.12)] lg:static lg:z-auto lg:max-h-none lg:rounded-none lg:border-t-0 lg:bg-transparent lg:shadow-none'
            : 'hidden lg:block'
      }`}
    >
      <div className="lg:hidden">
        <SheetHandle
          onClose={onClose}
          onDragOffset={(v) => {
            setDragY(v)
          }}
        />
      </div>
      {/* 底部留出悬浮「看板」按钮的高度，避免遮挡最后一行文案 */}
      <div className="lg:pb-0 pb-16">{children}</div>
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

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full bg-dark px-5 py-2.5 text-[12px] font-medium text-on-dark shadow-[0_8px_24px_rgba(20,20,19,0.18)] transition-transform duration-120 active:scale-[0.98]"
      >
        {open ? '收起看板' : selectedDevice ? '看板 · 已聚焦' : '看板'}
      </button>

      {open ? (
        <div
          className="fixed inset-x-0 bottom-0 z-40 max-h-[70dvh] overflow-y-auto rounded-t-xl bg-dark px-5 pb-16 text-on-dark transition-transform duration-160 ease-out"
          style={dragY > 0 ? { transform: `translateY(${String(dragY)}px)` } : undefined}
        >
          <SheetHandle
            onClose={onClose}
            onDark
            onDragOffset={(v) => {
              setDragY(v)
            }}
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
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-hairline px-4 lg:px-6">
      <span className="font-display text-[22px] font-medium leading-none tracking-tight text-ink">
        Headroom
      </span>
      <span className="hidden text-[12px] text-muted sm:inline">校园设备借用中台</span>

      <div className="ml-auto flex items-center gap-2">
        <span className="tabular hidden text-[12px] text-muted-soft md:inline">
          {deviceCount} 台在册
        </span>
        <Button variant="ghost" size="sm" onClick={onReset}>
          重置演示数据
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="size-3.5" aria-hidden />}
          onClick={onNew}
        >
          新建设备
        </Button>
      </div>
    </header>
  )
}
