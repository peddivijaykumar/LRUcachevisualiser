import React, { useState } from 'react'
import useStore from '../store/useStore'

export default function ControlPanel() {
  const [k, setK] = useState('')
  const [v, setV] = useState('')
  const put = useStore((s) => s.put)
  const getVal = useStore((s) => s.get)
  const reset = useStore((s) => s.reset)
  const setCapacity = useStore((s) => s.setCapacity)
  const play = useStore((s) => s.play)
  const pause = useStore((s) => s.pause)
  const playing = useStore((s) => s.playing)
  const history = useStore((s) => s.history)
  const next = useStore((s) => s.next)
  const prev = useStore((s) => s.prev)

  return (
    <div className="space-y-3">
      <div className="flex space-x-2">
        <input placeholder="Key" value={k} onChange={(e) => setK(e.target.value)} className="px-3 py-2 rounded border w-28 font-mono" />
        <input placeholder="Value" value={v} onChange={(e) => setV(e.target.value)} className="px-3 py-2 rounded border w-40" />
        <button onClick={() => { put(k || Date.now(), v); setK(''); setV('') }} className="px-4 py-2 bg-emerald-500 text-white rounded font-semibold">PUT</button>
        <button onClick={() => getVal(k)} className="px-4 py-2 bg-sky-500 text-white rounded font-semibold">GET</button>
        <button onClick={() => reset()} className="px-4 py-2 bg-rose-500 text-white rounded font-semibold">RESET</button>
      </div>
      <div className="flex items-center space-x-2">
        <label className="text-sm">Capacity</label>
        <select onChange={(e) => setCapacity(Number(e.target.value))} className="px-2 py-1 rounded border">
          {[2,3,4,5,6,8,10].map(n => <option key={n} value={n}>{n}</option>)}
        </select>
        <button
          onClick={() => (playing ? pause() : play())}
          className={`px-3 py-1 rounded ${playing ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'}`}
          disabled={history.length === 0}
        >
          {playing ? 'PAUSE' : 'PLAY'}
        </button>
        <button onClick={() => prev()} className="px-3 py-1 bg-slate-300 rounded">PREV</button>
        <button onClick={() => next()} className="px-3 py-1 bg-slate-300 rounded">NEXT</button>
      </div>
    </div>
  )
}
