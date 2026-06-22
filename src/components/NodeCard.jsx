import React from 'react'
import { motion } from 'framer-motion'

export default function NodeCard({ k, v, isHead, isTail }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex items-center space-x-3 bg-white dark:bg-slate-800 shadow rounded-lg px-4 py-2"
    >
      <div className="text-sm">
        <div className="text-xs text-slate-400">key</div>
        <div className="font-semibold text-lg font-mono">{k}</div>
      </div>
      <div className="text-sm">
        <div className="text-xs text-slate-400">value</div>
        <div className="font-semibold text-lg font-mono">{String(v)}</div>
      </div>
      <div className="ml-2 text-xs text-slate-500">
        {isHead && <span className="text-emerald-500 font-semibold">MRU</span>}
        {isTail && <span className="text-rose-500 font-semibold">LRU</span>}
      </div>
    </motion.div>
  )
}
