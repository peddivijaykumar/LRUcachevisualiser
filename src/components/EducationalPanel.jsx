import React from 'react'

export default function EducationalPanel(){
  return (
    <div className="p-4 bg-white/60 dark:bg-slate-800/60 rounded-lg shadow">
      <h3 className="font-heading text-lg font-semibold mb-2">What is LRU Cache?</h3>
      <p className="text-sm mb-2">LRU (Least Recently Used) cache evicts the least recently used item when capacity is exceeded. It uses:</p>
      <ul className="text-sm list-disc pl-5 space-y-1">
        <li><strong>Hash Map</strong> — O(1) lookup for nodes</li>
        <li><strong>Doubly Linked List</strong> — O(1) insertion & removal; keeps order from MRU → LRU</li>
      </ul>
      <h4 className="font-semibold mt-3">Time Complexity</h4>
      <p className="text-sm">GET: O(1) — PUT: O(1)</p>
    </div>
  )
}
