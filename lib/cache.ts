// Shared in-memory cache with globalThis persistence and explicit invalidation

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const globalForCache = globalThis as unknown as {
  __appCache?: Map<string, CacheEntry<unknown>>;
};

const cache = globalForCache.__appCache ?? new Map<string, CacheEntry<unknown>>();
globalForCache.__appCache = cache;

export function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setCached<T>(key: string, data: T, ttlMs: number = 30000): void {
  if (cache.size > 200) {
    const now = Date.now();
    for (const [k, v] of cache.entries()) {
      if (now > v.expiresAt) cache.delete(k);
    }
  }
  cache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

export function invalidateCache(keyOrPrefix?: string): void {
  if (!keyOrPrefix) {
    cache.clear();
    return;
  }
  for (const k of Array.from(cache.keys())) {
    if (k.startsWith(keyOrPrefix)) {
      cache.delete(k);
    }
  }
}
