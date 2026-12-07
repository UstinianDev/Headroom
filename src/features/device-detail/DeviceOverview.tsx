import { Pencil, Trash2 } from 'lucide-react'
import type { Device, DeviceStatus } from '@/data/types'
import { CATEGORY_LABEL } from '@/data/types'
import { formatDate, formatPrice, relativeDays } from '@/lib/format'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/Button'
import type { DeviceViewState } from '@/data/types'
import type { BorrowRecord } from '@/data/types'
import { BorrowTimeline } from './BorrowTimeline'

export const STATUS_CHOICES: { value: DeviceStatus; label: string }[] = [
  { value: 'available', label: '可借' },
  { value: 'in-use', label: '使用中' },
  { value: 'maintenance', label: '维修中' },
]

interface DeviceOverviewProps {
  device: Device
  viewState: DeviceViewState
  records: BorrowRecord[]
  nowMs: number
  pending: boolean
  onEdit: () => void
  onDelete: () => void
  onCreate: () => void
  onStatus: (status: DeviceStatus) => void
}

export function DeviceOverview({
  device,
  viewState,
  records,
  nowMs,
  pending,
  onEdit,
  onDelete,
  onCreate,
  onStatus,
}: DeviceOverviewProps) {
  return (
    <>
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <StatusBadge state={viewState} />
            <span className="tabular text-[12px] text-muted-soft">{device.code}</span>
          </div>
          <h2 className="mt-2 font-display text-[30px] font-medium leading-tight text-ink">
            {device.name}
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            {CATEGORY_LABEL[device.category]} · {device.location} · {device.owner} 负责
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Pencil className="size-3.5" aria-hidden />}
            onClick={onEdit}
          >
            编辑
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 className="size-3.5" aria-hidden />}
            onClick={onDelete}
          >
            删除
          </Button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5">
        <Fact label="购置价格" value={formatPrice(device.price)} mono />
        <Fact label="购入时间" value={formatDate(device.purchasedAt)} mono />
        <Fact label="借用次数" value={`${String(device.borrowCount)} 次`} mono />
        <Fact label="上次借出" value={relativeDays(device.lastBorrowedAt, nowMs)} />
      </dl>

      <section className="mt-6">
        <div className="flex items-baseline justify-between">
          <h3 className="text-[13px] font-medium text-ink">状态</h3>
          <span className="text-[12px] text-muted-soft">谁改的谁负责，改完记得说一声</span>
        </div>
        <div className="mt-2.5 flex gap-2">
          {STATUS_CHOICES.map((opt) => {
            const current = device.status === opt.value
            // 当前状态用 aria-current 而不是 disabled：disabled 会把焦点踢出 Tab 序列
            return (
              <button
                key={opt.value}
                type="button"
                aria-current={current ? 'true' : undefined}
                aria-disabled={current || pending}
                onClick={() => {
                  if (current || pending) return
                  onStatus(opt.value)
                }}
                className={`rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors duration-120 ${
                  current
                    ? 'cursor-default border-primary/35 bg-primary-soft text-ink'
                    : 'border-hairline text-muted hover:bg-surface-card hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="mt-7">
        <h3 className="text-[13px] font-medium text-ink">借用记录</h3>
        <div className="mt-3">
          <BorrowTimeline records={records} nowMs={nowMs} />
        </div>
      </section>

      <div className="mt-8 border-t border-hairline pt-4">
        <button
          type="button"
          onClick={onCreate}
          className="text-[12px] text-muted transition-colors duration-120 hover:text-ink"
        >
          找不到要的设备？新建一台
        </button>
      </div>
    </>
  )
}

function Fact({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[12px] text-muted-soft">{label}</dt>
      <dd className={`mt-1 text-[14px] text-ink ${mono ? 'tabular' : ''}`}>{value}</dd>
    </div>
  )
}
