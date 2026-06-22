import React from 'react'
import useStore from '../store/useStore'

export default function HistoryPanel() {
  const history = useStore((s) => s.history)
  const pointer = useStore((s) => s.pointer)
  const stepTo = useStore((s) => s.stepTo)

  return (
    <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-lg shadow">
      <h3 className="font-semibold mb-2">Operation History</h3>
      <div className="space-y-1 max-h-48 overflow-auto">
        {history.length === 0 && <div className="text-sm text-slate-400">No operations yet</div>}
        {history.map((op, i) => (
          <div key={i} onClick={() => stepTo(i)} className={`px-2 py-1 rounded cursor-pointer ${i === pointer ? 'bg-slate-200 dark:bg-slate-700' : ''}`}>
            {op.type === 'PUT' && (
              <span>PUT(<span className="font-mono">{String(op.key)}</span>, <span className="font-mono">{String(op.value)}</span>)</span>
            )}
            {op.type === 'GET' && (
              <span>GET(<span className="font-mono">{String(op.key)}</span>)</span>
            )}
            {op.type === 'RESET' && <span>RESET</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
