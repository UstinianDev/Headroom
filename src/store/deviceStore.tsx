import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import type { ReactNode } from 'react'
import type { BorrowRecord, Device, DeviceDataset } from '@/data/types'
import { buildSeed } from '@/data/seed'
import { applyVisibleOrder, sameOrder } from '@/lib/reorder'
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
  /** 乐观更新：先落界面，写盘失败再回滚 */
  | { type: 'mutate:optimistic'; dataset: DeviceDataset }
  | { type: 'mutate:rollback'; dataset: DeviceDataset; message: string }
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
  action: Extract<
    Action,
    { type: 'mutate:start' | 'mutate:success' | 'mutate:error' | 'mutate:optimistic' | 'mutate:rollback' }
  >,
): State {
  if (action.type === 'mutate:start') return { ...state, pendingMutation: true }
  // 乐观提交不置 pending：按钮的 loading 态会让「已生效」看起来像「还在等」
  if (action.type === 'mutate:optimistic') return { ...state, dataset: action.dataset }
  if (action.type === 'mutate:rollback') {
    return { ...state, dataset: action.dataset, errorMessage: action.message }
  }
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
  /**
   * 拖拽重排：把「当前可见顺序」写回 devices。
   * 只动可见设备占的槽位，被筛掉的设备保持原位——否则一次拖动会把没看见的也搅乱。
   */
  reorderDevices: (visibleOrder: string[]) => Promise<boolean>
  resetDemo: () => Promise<void>
  dismissError: () => void
}

const DevicesContext = createContext<DevicesApi | null>(null)

export function DevicesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL)
  /** 乐观提交失败时要回滚到「上一次成功落库」的数据 */
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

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

  /**
   * 乐观提交：状态变更（可借/使用中/维修中）这类操作不等 240–480ms 的模拟写盘，
   * 界面立刻切过去，写盘在后台跑；失败才回滚并报错。
   *
   * 原来每次改状态都要等一个往返，连续点三个按钮就要等三次，
   * 用户体感是「切换太慢」——延迟本身没有信息量，只是模拟后端的成本。
   */
  const commit = useCallback(
    async (next: DeviceDataset, select?: string | null): Promise<boolean> => {
      const previous = stateRef.current.dataset
      // 界面与选中同时落地，写盘在后台跑；成功路径上用户感知不到任何等待
      dispatch({ type: 'mutate:optimistic', dataset: next })
      if (select !== undefined) dispatch({ type: 'select', id: select })
      try {
        await repository.persist(next)
        return true
      } catch {
        // 回滚到提交前的数据，而不是「看起来没变」的半成品
        dispatch({ type: 'mutate:rollback', dataset: previous, message: '保存没成功，改动已还原' })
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

  const reorderDevices = useCallback<DevicesApi['reorderDevices']>(
    async (visibleOrder) => {
      const devices = applyVisibleOrder(state.dataset.devices, visibleOrder)
      if (sameOrder(devices, state.dataset.devices)) return true
      return commit({ ...state.dataset, devices })
    },
    [commit, state.dataset],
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
      reorderDevices,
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
      reorderDevices,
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
