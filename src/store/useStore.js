import create from 'zustand'
import { LRUCache } from '../utils/lru'

const useStore = create((set, get) => ({
  cache: new LRUCache(3),
  snapshot: null,
  history: [],
  pointer: -1,
  playing: false,
  init: (capacity = 3) => {
    const cache = new LRUCache(capacity)
    set({ cache, snapshot: cache.snapshot(), history: [], pointer: -1 })
  },
  put: (key, value) => {
    const { cache } = get()
    cache.put(key, value)
    const op = { type: 'PUT', key, value }
    get().record(op)
    set({ snapshot: cache.snapshot() })
  },
  get: (key) => {
    const { cache } = get()
    const val = cache.get(key)
    const op = { type: 'GET', key }
    get().record(op)
    set({ snapshot: cache.snapshot() })
    return val
  },
  reset: () => {
    const { cache } = get()
    cache.reset()
    get().record({ type: 'RESET' })
    set({ snapshot: cache.snapshot(), history: [], pointer: -1 })
  },
  setCapacity: (cap) => {
    const { cache } = get()
    cache.setCapacity(cap)
    set({ snapshot: cache.snapshot() })
  },
  record: (op) => {
    const h = get().history.slice(0, get().pointer + 1)
    h.push(op)
    set({ history: h, pointer: h.length - 1 })
  },
  stepTo: (index) => {
    const { history } = get()
    if (index < 0 || index >= history.length) return
    const cache = new LRUCache(3)
    for (let i = 0; i <= index; i++) {
      const op = history[i]
      if (op.type === 'PUT') cache.put(op.key, op.value)
      if (op.type === 'GET') cache.get(op.key)
      if (op.type === 'RESET') cache.reset()
    }
    set({ cache, snapshot: cache.snapshot(), pointer: index })
  },
  next: () => {
    const { pointer, history } = get()
    get().stepTo(Math.min(history.length - 1, pointer + 1))
  },
  prev: () => {
    const { pointer } = get()
    get().stepTo(Math.max(-1, pointer - 1))
  },
  play: () => {
    const { pointer, history } = get()
    // if already at end, reset pointer so playback restarts
    if (history.length > 0 && pointer >= history.length - 1) {
      set({ pointer: -1 })
    }
    set({ playing: true })
  },
  pause: () => set({ playing: false })
}))

export default useStore
