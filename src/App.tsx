import { useState } from 'react'
import { LayoutShell } from '@/components/LayoutShell'

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  return <LayoutShell selectedId={selectedId} onSelect={setSelectedId} />
}
