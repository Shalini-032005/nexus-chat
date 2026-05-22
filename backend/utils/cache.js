// Simple in-memory cache with TTL

class Cache {
  constructor(defaultTTL = 30000) {
    this.store = new Map()
    this.defaultTTL = defaultTTL
  }

  set(key, value, ttl = this.defaultTTL) {
    const expiresAt = Date.now() + ttl
    this.store.set(key, { value, expiresAt })
  }

  get(key) {
    const entry = this.store.get(key)
    if (!entry) return null
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }
    return entry.value
  }

  has(key) {
    return this.get(key) !== null
  }

  delete(key) {
    this.store.delete(key)
  }

  flush() {
    const count = this.store.size
    this.store.clear()
    return count
  }

  size() {
    return this.store.size
  }
}

module.exports = new Cache(30000) // singleton with 30s TTL
