class Node {
  constructor(key, value) {
    this.key = key
    this.value = value
    this.prev = null
    this.next = null
  }
}

export class LRUCache {
  constructor(capacity = 3) {
    if (capacity < 1) throw new Error('Capacity must be >= 1')
    this.capacity = capacity
    this.map = new Map()
    this.head = null // MRU
    this.tail = null // LRU
    this._size = 0
    this.stats = { hits: 0, misses: 0, ops: 0 }
  }

  get size() {
    return this._size
  }

  getCapacity() {
    return this.capacity
  }

  setCapacity(cap) {
    if (cap < 1) throw new Error('Capacity must be >= 1')
    this.capacity = cap
    while (this._size > this.capacity) {
      this.evict()
    }
  }

  attachToHead(node) {
    node.next = this.head
    node.prev = null
    if (this.head) this.head.prev = node
    this.head = node
    if (!this.tail) this.tail = node
  }

  detach(node) {
    if (node.prev) node.prev.next = node.next
    if (node.next) node.next.prev = node.prev
    if (node === this.head) this.head = node.next
    if (node === this.tail) this.tail = node.prev
    node.next = null
    node.prev = null
  }

  evict() {
    if (!this.tail) return
    const key = this.tail.key
    this.map.delete(key)
    const oldTail = this.tail
    if (oldTail.prev) {
      this.tail = oldTail.prev
      this.tail.next = null
    } else {
      this.head = this.tail = null
    }
    this._size--
    return key
  }

  get(key) {
    this.stats.ops++
    const node = this.map.get(key)
    if (!node) {
      this.stats.misses++
      return undefined
    }
    this.detach(node)
    this.attachToHead(node)
    this.stats.hits++
    return node.value
  }

  put(key, value) {
    this.stats.ops++
    const existing = this.map.get(key)
    if (existing) {
      existing.value = value
      this.detach(existing)
      this.attachToHead(existing)
      return
    }
    const node = new Node(key, value)
    this.map.set(key, node)
    this.attachToHead(node)
    this._size++
    if (this._size > this.capacity) {
      this.evict()
    }
  }

  reset() {
    this.map.clear()
    this.head = this.tail = null
    this._size = 0
    this.stats = { hits: 0, misses: 0, ops: 0 }
  }

  snapshot() {
    const nodes = []
    let cur = this.head
    while (cur) {
      nodes.push({ key: cur.key, value: cur.value })
      cur = cur.next
    }
    return {
      nodes,
      head: this.head ? this.head.key : null,
      tail: this.tail ? this.tail.key : null,
      size: this._size,
      capacity: this.capacity,
      stats: { ...this.stats }
    }
  }
}

export default LRUCache
