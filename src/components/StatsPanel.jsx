import React from 'react'
import useStore from '../store/useStore'

export default function StatsPanel(){
  const snapshot = useStore(s => s.snapshot)
  if(!snapshot) return null

  const { stats, size, capacity } = snapshot
  const total = stats.ops || 0
  const hits = stats.hits || 0
  const misses = stats.misses || 0
  const hitRate = total === 0 ? 0 : Math.round((hits / total) * 10000) / 100

  return (
    <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-lg shadow">
      <h3 className="font-heading text-lg font-semibold mb-2">Statistics</h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div><strong>Hits:</strong> {hits}</div>
        <div><strong>Misses:</strong> {misses}</div>
        <div><strong>Hit Rate:</strong> {hitRate}%</div>
        <div><strong>Size:</strong> {size}</div>
        <div><strong>Capacity:</strong> {capacity}</div>
        <div><strong>Total Ops:</strong> {total}</div>
      </div>
    </div>
  )
}
