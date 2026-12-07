interface LayoutShellProps {
  selectedId: string | null
  onSelect: (id: string | null) => void
}

/**
 * 三区骨架：360 / 自适应 / 320，刻意不等宽。
 * 阶段 1 只锁边界，三个区域的内容由后续模块填充。
 */
export function LayoutShell({ selectedId, onSelect }: LayoutShellProps) {
  return (
    <div className="min-h-dvh">
      <header className="flex h-16 items-center gap-4 border-b border-hairline px-6">
        <span className="font-display text-2xl font-medium tracking-tight text-ink">Headroom</span>
        <span className="text-[13px] text-muted">校园设备借用中台</span>
        <button
          type="button"
          onClick={() => {
            onSelect(null)
          }}
          className="ml-auto rounded-md border border-hairline bg-surface px-4 py-2 text-[13px] font-medium text-ink transition-colors duration-120 hover:bg-surface-card"
        >
          {selectedId ? '取消选中' : '未选中'}
        </button>
      </header>

      <main className="flex min-h-[calc(100dvh-4rem)]">
        <aside className="w-[360px] shrink-0 border-r border-hairline p-4">
          <p className="text-[13px] text-muted">设备列表 · 360</p>
        </aside>
        <section className="min-w-0 flex-1 p-6">
          <p className="text-[13px] text-muted">详情面板 · flex</p>
        </section>
        <aside className="w-[320px] shrink-0 bg-dark p-4">
          <p className="text-[13px] text-on-dark-soft">统计看板 · 320</p>
        </aside>
      </main>
    </div>
  )
}
