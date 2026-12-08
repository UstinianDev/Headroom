import { useEffect, useState } from 'react'
import type { Device, DeviceStatus } from '@/data/types'
import { useDevices } from '@/store/deviceStore'
import { deriveViewState } from '@/store/selectors'
import { useNow } from '@/lib/clock'
import { Skeleton } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useToast } from '@/components/Toast'
import { STATUS_LABEL } from '@/data/types'
import { greeting } from '@/lib/greeting'
import { DeviceForm, type DeviceDraft } from './DeviceForm'
import { DeviceOverview } from './DeviceOverview'
import { shouldExitOnClose, shouldLeaveCreate, shouldLeaveEdit, type DetailMode } from './editGuard'

interface DeviceDetailProps {
  /** 外部新建请求的序号，变化即切到新建表单 */
  createNonce: number
  /** 外部关闭请求的序号，变化即退出所有表单态 */
  closeNonce: number
  onCreate: () => void
  /** 表单处于新建/编辑态时上报，供外层决定窄屏面板是否可见 */
  onFormActiveChange: (active: boolean) => void
}

/**
 * 表单态的单一来源。四条规则按优先级串行：
 * 新建请求 → 关闭请求 → 编辑中换了设备 → 新建中选中了设备。
 *
 * 全部在渲染期同步收敛，不用 effect：effect 会多渲染一帧，面板会闪一下才关。
 */
function useDetailMode(createNonce: number, closeNonce: number, selectedId: string | null) {
  const [mode, setMode] = useState<DetailMode>('view')
  /** 记住「正在编辑谁」，防止编辑中切换选中设备后把改动写到另一台设备上 */
  const [editingId, setEditingId] = useState<string | null>(null)
  const [seenCreate, setSeenCreate] = useState(createNonce)
  const [seenClose, setSeenClose] = useState(closeNonce)

  // 顶栏点「新建设备」时序号变化，这里跟随切换到表单。
  // 同一轮渲染里若紧接着因「选中设备」而关闭表单，两者会互相打架，
  // 所以先处理新建请求，再让关闭规则决定最终状态。
  if (createNonce !== seenCreate) {
    setSeenCreate(createNonce)
    if (createNonce > 0) setMode('create')
  }

  // 抽屉下滑关闭：外层只能清选中，清不掉新建表单（它没有选中设备）。
  // 关闭请求必须显式传进来，否则面板会原地弹回。
  if (closeNonce !== seenClose) {
    setSeenClose(closeNonce)
    if (shouldExitOnClose(mode)) {
      setMode('view')
      setEditingId(null)
    }
  }

  // 编辑中换了选中设备（或取消选中）→ 退出编辑，丢弃未保存的表单
  if (shouldLeaveEdit(mode, editingId, selectedId)) {
    setMode('view')
    setEditingId(null)
  }

  // 新建表单期间选中了某台设备 → 让位给它，关闭新建表单。
  // 关闭时把 seenCreate 清到一个「未来不会自动匹配」的值没有意义，
  // 关键是下次顶栏点击 nonce 自增，仍会与 seenCreate 不同，从而重新打开。
  if (selectedId !== null && shouldLeaveCreate(mode)) {
    setMode('view')
  }

  return { mode, setMode, editingId, setEditingId }
}

export function DeviceDetail({
  createNonce,
  closeNonce,
  onCreate,
  onFormActiveChange,
}: DeviceDetailProps) {
  const { phase, selectedDevice, selectedId, dataset, recordsOf, updateDevice, deleteDevice, setStatus, pendingMutation, createDevice } =
    useDevices()
  const now = useNow()
  const toast = useToast()

  const { mode, setMode, setEditingId } = useDetailMode(createNonce, closeNonce, selectedId)
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    onFormActiveChange(mode === 'create' || mode === 'edit')
  }, [mode, onFormActiveChange])

  const device: Device | null = selectedDevice

  const handleSave = async (draft: DeviceDraft) => {
    if (mode === 'create') {
      const ok = await createDevice(draft)
      if (ok) {
        setMode('view')
        toast.success(`已新建 ${draft.code}`)
      }
      return
    }
    if (device === null) return
    const ok = await updateDevice(device.id, draft)
    if (ok) {
      setMode('view')
      setEditingId(null)
      toast.success(`已保存 ${device.code}`)
    }
  }

  const handleDelete = async () => {
    if (device === null) return
    const code = device.code
    const ok = await deleteDevice(device.id)
    setConfirmOpen(false)
    if (ok) toast.success(`已删除 ${code}`)
  }

  const handleStatus = async (status: DeviceStatus) => {
    if (device === null) return
    const ok = await setStatus(device.id, status)
    if (ok) toast.success(`状态已改为${STATUS_LABEL[status]}`)
  }

  // 新建表单不依赖选中设备，必须自己确保面板可见（窄屏面板默认随 selectedId 开关）
  if (mode === 'create') {
    return (
      <FormPanel
        title="新建设备"
        subtitle="先填编号和名字，其他可以之后再补。"
        form={
          <DeviceForm
            initial={null}
            existingCodes={dataset.devices.map((d) => d.code)}
            pending={pendingMutation}
            onSubmit={(draft) => {
              void handleSave(draft)
            }}
            onCancel={() => {
              setMode('view')
            }}
          />
        }
      />
    )
  }

  if (phase === 'loading') return <DetailSkeleton />

  // 空状态要撑满主界面，星带才有铺开的空间
  if (device === null) {
    return (
      <div className="flex min-h-0 flex-1 flex-col lg:h-full">
        <EmptyDetail />
      </div>
    )
  }

  if (mode === 'edit') {
    return (
      <FormPanel
        title="编辑设备"
        subtitle={device.code}
        form={
          <DeviceForm
            initial={device}
            existingCodes={dataset.devices.map((d) => d.code)}
            pending={pendingMutation}
            onSubmit={(draft) => {
              void handleSave(draft)
            }}
            onCancel={() => {
              setMode('view')
              setEditingId(null)
            }}
          />
        }
      />
    )
  }

  return (
    <div key={selectedId} className="animate-[detail-enter_200ms_cubic-bezier(0.16,1,0.3,1)_both]">
      <DeviceOverview
        device={device}
        viewState={deriveViewState(device, dataset.records, now)}
        records={recordsOf(device.id)}
        nowMs={now}
        pending={pendingMutation}
        onEdit={() => {
          setEditingId(device.id)
          setMode('edit')
        }}
        onDelete={() => {
          setConfirmOpen(true)
        }}
        onCreate={onCreate}
        onStatus={(status) => {
          void handleStatus(status)
        }}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={`删除 ${device.code}？`}
        description="这台设备的借用记录会一起删掉，而且没法撤销。如果是借用中，建议先把状态改成维修再删。"
        confirmLabel="删除设备"
        pending={pendingMutation}
        onConfirm={() => {
          void handleDelete()
        }}
        onCancel={() => {
          setConfirmOpen(false)
        }}
      />
    </div>
  )
}

function FormPanel({
  title,
  subtitle,
  form,
}: {
  title: string
  subtitle: string
  form: React.ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <h2 className="font-display text-[1.75rem] font-medium leading-tight text-ink">{title}</h2>
      <p className="tabular mt-1.5 text-caption text-muted">{subtitle}</p>
      <div className="mt-7">{form}</div>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-7">
      <Skeleton lines={2} />
      <div className="grid grid-cols-2 gap-5">
        <Skeleton />
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>
      <Skeleton lines={4} />
    </div>
  )
}

function EmptyDetail() {
  const hour = new Date().getHours()
  return (
    <EmptyState
      constellation
      title={greeting(hour)}
      description="左边列表点任意一行，这里会显示它的全部信息、借用记录，还有可以做的事。"
    />
  )
}
