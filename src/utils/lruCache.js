/**
 * LRU Cache with localStorage persistence
 * Implements Least Recently Used eviction strategy with size limits
 */

export class LRUCache {
  constructor(storageKey, maxItems = 100) {
    this.storageKey = storageKey;
    this.maxItems = maxItems;
    this.cache = new Map();
    this.loadFromStorage();
  }

  /**
   * Load cache from localStorage
   */
  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const entries = JSON.parse(stored);
        // Restore in order (most recent last)
        entries.forEach(([key, value]) => {
          this.cache.set(key, value);
        });
      }
    } catch (err) {
      console.warn(`Failed to load cache from storage (${this.storageKey}):`, err);
      // If storage is corrupt, clear it
      this.cache.clear();
    }
  }

  /**
   * Save cache to localStorage with quota error handling
   */
  saveToStorage() {
    try {
      const entries = Array.from(this.cache.entries());
      localStorage.setItem(this.storageKey, JSON.stringify(entries));
    } catch (err) {
      if (err.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded, reducing cache size');
        // Reduce cache size by 50% and try again
        this.evictOldest(Math.floor(this.cache.size / 2));
        try {
          const entries = Array.from(this.cache.entries());
          localStorage.setItem(this.storageKey, JSON.stringify(entries));
        } catch (retryErr) {
          console.error('Failed to save cache even after reduction:', retryErr);
        }
      } else {
        console.warn(`Failed to save cache to storage (${this.storageKey}):`, err);
      }
    }
  }

  /**
   * Get value from cache
   * @param {string} key - Cache key
   * @returns {*} Cached value or undefined
   */
  get(key) {
    if (!this.cache.has(key)) {
      return undefined;
    }

    // Move to end (mark as recently used)
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);

    return value;
  }

  /**
   * Set value in cache
   * @param {string} key - Cache key
   * @param {*} value - Value to cache
   */
  set(key, value) {
    // If key exists, delete it first (will re-add at end)
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    // Add to end (most recently used)
    this.cache.set(key, value);

    // Evict oldest if over limit
    if (this.cache.size > this.maxItems) {
      this.evictOldest(1);
    }

    // Persist to storage
    this.saveToStorage();
  }

  /**
   * Check if key exists in cache
   * @param {string} key - Cache key
   * @returns {boolean}
   */
  has(key) {
    return this.cache.has(key);
  }

  /**
   * Evict oldest N items from cache
   * @param {number} count - Number of items to evict
   */
  evictOldest(count = 1) {
    const keys = Array.from(this.cache.keys());
    for (let i = 0; i < Math.min(count, keys.length); i++) {
      this.cache.delete(keys[i]);
    }
  }

  /**
   * Clear all cache
   */
  clear() {
    this.cache.clear();
    try {
      localStorage.removeItem(this.storageKey);
    } catch (err) {
      console.warn(`Failed to clear cache storage (${this.storageKey}):`, err);
    }
  }

  /**
   * Get cache size
   * @returns {number}
   */
  get size() {
    return this.cache.size;
  }
}
