import React, { useEffect } from 'react'
import Visualizer from './components/Visualizer'
import ControlPanel from './components/ControlPanel'
import HistoryPanel from './components/HistoryPanel'
import StatsPanel from './components/StatsPanel'
import EducationalPanel from './components/EducationalPanel'
import useStore from './store/useStore'

export default function App(){
  const init = useStore(s => s.init)
  const playing = useStore(s => s.playing)
  const history = useStore(s => s.history)
  const pointer = useStore(s => s.pointer)
  const next = useStore(s => s.next)

  useEffect(() => {
    init(3)
  }, [])

  const pause = useStore(s => s.pause)
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      if (pointer < history.length - 1) {
        next()
      } else {
        // reached the end — pause playback
        pause()
      }
    }, 700)
    return () => clearInterval(id)
  }, [playing, pointer, history.length])

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-heading font-bold">LRU Cache Visualiser</h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Visualizer />
            <ControlPanel />
          </div>
          <div className="space-y-4">
            <StatsPanel />
            <HistoryPanel />
            <EducationalPanel />
          </div>
        </div>
      </div>
    </div>
  )
}
