import React from 'react'
import useStore from '../store/useStore'
import NodeCard from './NodeCard'

export default function Visualizer() {
  const snapshot = useStore((s) => s.snapshot)

  if (!snapshot) return null

  return (
    <div className="p-4 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 rounded-lg shadow">
      <div className="flex items-center space-x-4 overflow-auto">
        {snapshot.nodes.length === 0 ? (
          <div className="text-slate-500">Cache is empty</div>
        ) : (
          snapshot.nodes.map((n, i) => (
            <div key={String(n.key)} className="min-w-[150px]">
              <NodeCard k={n.key} v={n.value} isHead={i === 0} isTail={i === snapshot.nodes.length - 1} />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
