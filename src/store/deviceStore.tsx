import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { BorrowRecord, Device, DeviceDataset } from '@/data/types'
import { buildSeed } from '@/data/seed'
import { clearDataset, repository } from './repository'
import { loadDataset } from './repository'
import { nextSelection } from './selection'

export type LoadPhase = 'loading' | 'ready' | 'error'

interface State {
  phase: LoadPhase
  dataset: DeviceDataset
  selectedId: string | null
  errorMessage: string | null
  pendingMutation: boolean
}

type Action =
  | { type: 'load:start' }
  | { type: 'load:success'; dataset: DeviceDataset }
  | { type: 'load:error'; message: string }
  | { type: 'select'; id: string | null }
  | { type: 'mutate:start' }
  | { type: 'mutate:success'; dataset: DeviceDataset; select: string | null | undefined }
  | { type: 'mutate:error'; message: string }
  | { type: 'error:clear' }

const EMPTY: DeviceDataset = { devices: [], records: [] }

const INITIAL: State = {
  phase: 'loading',
  dataset: EMPTY,
  selectedId: null,
  errorMessage: null,
  pendingMutation: false,
}

function reducer(state: State, action: Action): State {
  if (action.type === 'load:start') return { ...state, phase: 'loading', errorMessage: null }
  if (action.type === 'load:success') {
    return { ...state, phase: 'ready', dataset: action.dataset, errorMessage: null }
  }
  if (action.type === 'load:error') {
    return { ...state, phase: 'error', errorMessage: action.message }
  }
  if (action.type === 'error:clear') return { ...state, errorMessage: null }
  if (action.type === 'select') {
    // 切换语义：再点同一台即取消选中
    const target = nextSelection(state.selectedId, action.id)
    // 选中不存在的设备时回落到空选，详情面板不展示幽灵数据
    const exists = target === null || state.dataset.devices.some((d) => d.id === target)
    return { ...state, selectedId: exists ? target : null }
  }
  return reduceMutate(state, action)
}

function reduceMutate(
  state: State,
  action: Extract<Action, { type: 'mutate:start' | 'mutate:success' | 'mutate:error' }>,
): State {
  if (action.type === 'mutate:start') return { ...state, pendingMutation: true }
  if (action.type === 'mutate:error') {
    return { ...state, pendingMutation: false, errorMessage: action.message }
  }
  // 新建时可指定新选中项；其余场景只在原选中项仍存在时保留
  const target = action.select === undefined ? state.selectedId : action.select
  const stillExists = target !== null && action.dataset.devices.some((d) => d.id === target)
  return {
    ...state,
    pendingMutation: false,
    dataset: action.dataset,
    selectedId: stillExists ? target : null,
  }
}

export interface DevicesApi {
  phase: LoadPhase
  dataset: DeviceDataset
  selectedId: string | null
  selectedDevice: Device | null
  recordsOf: (deviceId: string) => BorrowRecord[]
  errorMessage: string | null
  pendingMutation: boolean
  select: (id: string | null) => void
  createDevice: (draft: Omit<Device, 'id' | 'borrowCount' | 'lastBorrowedAt'>) => Promise<boolean>
  updateDevice: (id: string, patch: Partial<Omit<Device, 'id'>>) => Promise<boolean>
  deleteDevice: (id: string) => Promise<boolean>
  setStatus: (id: string, status: Device['status']) => Promise<boolean>
  resetDemo: () => Promise<void>
  dismissError: () => void
}

const DevicesContext = createContext<DevicesApi | null>(null)

export function DevicesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL)

  useEffect(() => {
    // React 19 对卸载后 dispatch 不再告警，重复 dispatch 同一份数据也是幂等的
    void (async () => {
      try {
        const dataset = await repository.fetchAll(() => loadDataset(buildSeed))
        dispatch({ type: 'load:success', dataset })
      } catch {
        // 加载失败必须给出可恢复的文案，不能只打 console
        dispatch({ type: 'load:error', message: '设备列表没加载出来，刷新页面再试' })
      }
    })()
  }, [])

  const commit = useCallback(
    async (next: DeviceDataset, select?: string | null): Promise<boolean> => {
      dispatch({ type: 'mutate:start' })
      try {
        const saved = await repository.persist(next)
        dispatch({ type: 'mutate:success', dataset: saved, select })  // select 为 undefined 表示保留原选中
        return true
      } catch {
        dispatch({ type: 'mutate:error', message: '保存没成功，改动已还原' })
        return false
      }
    },
    [],
  )

  const select = useCallback((id: string | null) => {
    dispatch({ type: 'select', id })
  }, [])

  const createDevice = useCallback<DevicesApi['createDevice']>(
    async (draft) => {
      const nextSeq = state.dataset.devices.length + 1
      const device: Device = {
        ...draft,
        id: `dev_${String(nextSeq).padStart(2, '0')}_${Date.now().toString(36)}`,
        borrowCount: 0,
        lastBorrowedAt: null,
      }
      // 新建后直接选中它：用户刚填完，下一步一定是在详情里核对
      return commit({ ...state.dataset, devices: [...state.dataset.devices, device] }, device.id)
    },
    [commit, state.dataset],
  )

  const updateDevice = useCallback<DevicesApi['updateDevice']>(
    async (id, patch) => {
      const devices = state.dataset.devices.map((d) => (d.id === id ? { ...d, ...patch } : d))
      return commit({ ...state.dataset, devices })
    },
    [commit, state.dataset],
  )

  const deleteDevice = useCallback<DevicesApi['deleteDevice']>(
    async (id) => {
      const devices = state.dataset.devices.filter((d) => d.id !== id)
      const records = state.dataset.records.filter((r) => r.deviceId !== id)
      return commit({ devices, records })
    },
    [commit, state.dataset],
  )

  const setStatus = useCallback<DevicesApi['setStatus']>(
    async (id, status) => updateDevice(id, { status }),
    [updateDevice],
  )

  const resetDemo = useCallback(async () => {
    clearDataset()
    const seed = buildSeed()
    await commit(seed)
  }, [commit])

  const dismissError = useCallback(() => {
    dispatch({ type: 'error:clear' })
  }, [])

  const recordsOf = useCallback(
    (deviceId: string) =>
      state.dataset.records
        .filter((r) => r.deviceId === deviceId)
        .sort((a, b) => b.borrowedAt.localeCompare(a.borrowedAt)),
    [state.dataset.records],
  )

  const selectedDevice = useMemo(() => {
    if (state.selectedId === null) return null
    return state.dataset.devices.find((d) => d.id === state.selectedId) ?? null
  }, [state.dataset.devices, state.selectedId])

  const api = useMemo<DevicesApi>(
    () => ({
      phase: state.phase,
      dataset: state.dataset,
      selectedId: state.selectedId,
      selectedDevice,
      recordsOf,
      errorMessage: state.errorMessage,
      pendingMutation: state.pendingMutation,
      select,
      createDevice,
      updateDevice,
      deleteDevice,
      setStatus,
      resetDemo,
      dismissError,
    }),
    [
      state.phase,
      state.dataset,
      state.selectedId,
      state.errorMessage,
      state.pendingMutation,
      selectedDevice,
      recordsOf,
      select,
      createDevice,
      updateDevice,
      deleteDevice,
      setStatus,
      resetDemo,
      dismissError,
    ],
  )

  return <DevicesContext.Provider value={api}>{children}</DevicesContext.Provider>
}

export function useDevices(): DevicesApi {
  const ctx = useContext(DevicesContext)
  if (!ctx) throw new Error('useDevices 必须在 DevicesProvider 内使用')
  return ctx
}
