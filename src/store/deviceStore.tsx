import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { BorrowRecord, Device, DeviceDataset } from '@/data/types'
import { buildSeed } from '@/data/seed'
import { clearDataset, repository, setLatency, PROD_LATENCY } from './repository'
import { loadDataset } from './repository'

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
  | { type: 'mutate:success'; dataset: DeviceDataset }
  | { type: 'mutate:error'; message: string }

const EMPTY: DeviceDataset = { devices: [], records: [] }

const INITIAL: State = {
  phase: 'loading',
  dataset: EMPTY,
  selectedId: null,
  errorMessage: null,
  pendingMutation: false,
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'load:start':
      return { ...state, phase: 'loading', errorMessage: null }
    case 'load:success':
      return { ...state, phase: 'ready', dataset: action.dataset, errorMessage: null }
    case 'load:error':
      return { ...state, phase: 'error', errorMessage: action.message }
    case 'select': {
      if (state.selectedId === action.id) return state
      // 删除或筛选后重新选中时，详情面板不应展示不存在的设备
      const stillExists =
        action.id === null || state.dataset.devices.some((d) => d.id === action.id)
      return { ...state, selectedId: stillExists ? action.id : null }
    }
    case 'mutate:start':
      return { ...state, pendingMutation: true }
    case 'mutate:success': {
      const stillExists = state.dataset.devices.some((d) => d.id === state.selectedId)
      return {
        ...state,
        pendingMutation: false,
        dataset: action.dataset,
        selectedId: stillExists ? state.selectedId : null,
      }
    }
    case 'mutate:error':
      return { ...state, pendingMutation: false, errorMessage: action.message }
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
    async (next: DeviceDataset): Promise<boolean> => {
      dispatch({ type: 'mutate:start' })
      try {
        const saved = await repository.persist(next)
        dispatch({ type: 'mutate:success', dataset: saved })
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
      return commit({ ...state.dataset, devices: [...state.dataset.devices, device] })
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
    dispatch({ type: 'load:start' })
    dispatch({ type: 'load:success', dataset: state.dataset })
  }, [state.dataset])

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

export function useResetLatencyForTests(): void {
  setLatency(PROD_LATENCY)
}
