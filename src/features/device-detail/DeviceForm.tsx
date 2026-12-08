import { useState } from 'react'
import type { Device, DeviceCategory } from '@/data/types'
import { CATEGORIES, CATEGORY_LABEL } from '@/data/types'
import { Button } from '@/components/Button'
import { SelectField, TextField } from '@/components/Field'
import { validateDraft, type DraftErrors } from './validateDraft'
import { filledOrDefault, initialDraft } from './draftDefaults'

export interface DeviceDraft {
  code: string
  name: string
  category: DeviceCategory
  location: string
  owner: string
  price: number
  status: Device['status']
  purchasedAt: string
}

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABEL[c] }))

const STATUS_OPTIONS: { value: Device['status']; label: string }[] = [
  { value: 'available', label: '可借' },
  { value: 'in-use', label: '使用中' },
  { value: 'maintenance', label: '维修中' },
]

interface DeviceFormProps {
  initial: Device | null
  existingCodes: string[]
  pending: boolean
  onSubmit: (draft: DeviceDraft) => void
  onCancel: () => void
}

export function DeviceForm({ initial, existingCodes, pending, onSubmit, onCancel }: DeviceFormProps) {
  const [draft, setDraft] = useState(() => initialDraft(initial))
  const [errors, setErrors] = useState<DraftErrors>({})

  const set = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  const submit = () => {
    const next = validateDraft(
      { code: draft.code, name: draft.name, price: draft.price },
      existingCodes,
      initial?.code,
    )
    setErrors(next)
    if (Object.keys(next).length > 0) return

    onSubmit({
      code: draft.code.trim(),
      name: draft.name.trim(),
      category: draft.category,
      location: filledOrDefault(draft.location, '未登记地点'),
      owner: filledOrDefault(draft.owner, '未指派'),
      price: Number(draft.price),
      status: draft.status,
      purchasedAt: initial?.purchasedAt ?? new Date().toISOString().slice(0, 10),
    })
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <TextField
        label="资产编号"
        value={draft.code}
        onChange={(e) => {
          set('code', e.target.value)
        }}
        placeholder="HR-CAM-020"
        error={errors.code}
        autoFocus
      />
      <TextField
        label="设备名称"
        value={draft.name}
        onChange={(e) => {
          set('name', e.target.value)
        }}
        placeholder="索尼 A7M4 机身"
        error={errors.name}
      />
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="类别"
          value={draft.category}
          onChange={(e) => {
            set('category', e.target.value as DeviceCategory)
          }}
          options={CATEGORY_OPTIONS}
        />
        <SelectField
          label="状态"
          value={draft.status}
          onChange={(e) => {
            set('status', e.target.value as Device['status'])
          }}
          options={STATUS_OPTIONS}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <TextField
          label="存放地点"
          value={draft.location}
          onChange={(e) => {
            set('location', e.target.value)
          }}
          placeholder="信息楼 302"
        />
        <TextField
          label="负责人"
          value={draft.owner}
          onChange={(e) => {
            set('owner', e.target.value)
          }}
          placeholder="陈默"
        />
      </div>
      <TextField
        label="购置价格"
        value={draft.price}
        onChange={(e) => {
          set('price', e.target.value)
        }}
        inputMode="numeric"
        placeholder="16800"
        hint="单位：元"
        error={errors.price}
      />

      <div className="mt-2 flex justify-end gap-2.5">
        <Button variant="secondary" onClick={onCancel} disabled={pending}>
          取消
        </Button>
        <Button variant="primary" type="submit" loading={pending}>
          {initial === null ? '新建设备' : '保存修改'}
        </Button>
      </div>
    </form>
  )
}
