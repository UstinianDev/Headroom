import { useCallback, useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { DevicesProvider, useDevices } from '@/store/deviceStore'
import { ToastProvider } from '@/components/Toast'
import { Button } from '@/components/Button'
import { DeviceList } from '@/features/device-list/DeviceList'
import { DeviceDetail } from '@/features/device-detail/DeviceDetail'
import { Dashboard } from '@/features/dashboard/Dashboard'
import { readSession, markSession } from '@/store/storage'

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
  // 新建请求用自增序号表达：详情面板自己判断何时切到表单，不需要共享 mode 状态
  const [createNonce, setCreateNonce] = useState(0)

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
    setCreateNonce((n) => n + 1)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        onReset={() => {
          void resetDemo()
        }}
        onNew={requestCreate}
        deviceCount={dataset.devices.length}
      />

      {/* 三档结构性塌缩：≥1280 三栏 / 1024–1279 两栏 / <1024 单列 */}
      <main className="flex min-h-0 flex-1 flex-col lg:h-[calc(100dvh-4rem)] lg:flex-row">
        <aside className="flex min-h-0 w-full shrink-0 flex-col border-b border-hairline lg:w-[340px] lg:border-b-0 lg:border-r xl:w-[360px]">
          <DeviceList playEntrance={PLAY_ENTRANCE} />
        </aside>

        <section className="min-w-0 flex-1 overflow-y-auto px-5 py-6 lg:px-8 lg:py-8 xl:px-10">
          <DeviceDetail createNonce={createNonce} onCreate={requestCreate} />
        </section>

        {/* 1280 以下折叠为底部抽屉，不硬塞第三栏 */}
        <aside className="hidden w-[320px] shrink-0 overflow-y-auto bg-dark px-5 py-6 xl:block">
          <Dashboard />
        </aside>

        <MobileDashboard />
      </main>
    </div>
  )
}

/** 窄屏下的看板：常驻底部抽屉开关，展开后覆盖上滑 */
function MobileDashboard() {
  const [open, setOpen] = useState(false)
  const { selectedDevice } = useDevices()

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
        }}
        aria-expanded={open}
        className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full bg-dark px-5 py-2.5 text-[12px] font-medium text-on-dark shadow-[0_8px_24px_rgba(20,20,19,0.18)] transition-transform duration-120 active:scale-[0.98]"
      >
        {open ? '收起看板' : selectedDevice ? '看板 · 已聚焦' : '看板'}
      </button>

      {open ? (
        <div className="fixed inset-x-0 bottom-0 z-30 max-h-[70dvh] overflow-y-auto rounded-t-xl bg-dark px-5 pb-16 pt-5">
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
