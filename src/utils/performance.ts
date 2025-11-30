/**
 * Performance utilities for handling large numbers of features
 */

/**
 * Request idle callback polyfill
 */
export const requestIdleCallback =
  typeof window !== 'undefined' && 'requestIdleCallback' in window
    ? window.requestIdleCallback
    : (cb: () => void) => setTimeout(cb, 1);

/**
 * Cancel idle callback polyfill
 */
export const cancelIdleCallback =
  typeof window !== 'undefined' && 'cancelIdleCallback' in window
    ? window.cancelIdleCallback
    : (id: number) => clearTimeout(id);

/**
 * Batch process items with idle callbacks for smooth performance
 */
export async function batchProcess<T, R>(
  items: T[],
  processor: (item: T) => R,
  batchSize = 50
): Promise<R[]> {
  const results: R[] = [];
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = batch.map(processor);
    results.push(...batchResults);
    
    // Yield to main thread between batches
    if (i + batchSize < items.length) {
      await new Promise((resolve) => requestIdleCallback(resolve as () => void));
    }
  }
  
  return results;
}

/**
 * Virtual viewport for rendering only visible items
 */
export function getVisibleItems<T extends { bounds: { north: number; south: number; east: number; west: number } }>(
  items: T[],
  viewport: { north: number; south: number; east: number; west: number }
): T[] {
  return items.filter((item) => {
    return !(
      item.bounds.south > viewport.north ||
      item.bounds.north < viewport.south ||
      item.bounds.west > viewport.east ||
      item.bounds.east < viewport.west
    );
  });
}

/**
 * Measure render performance
 */
export function measureRenderTime(name: string): () => number {
  const start = performance.now();
  return () => {
    const duration = performance.now() - start;
    if (duration > 16) {
      console.warn(`[Performance] ${name} took ${duration.toFixed(2)}ms (frame budget exceeded)`);
    }
    return duration;
  };
}

/**
 * Create a simple LRU cache for expensive computations
 */
export function createLRUCache<K, V>(maxSize: number): {
  get: (key: K) => V | undefined;
  set: (key: K, value: V) => void;
  clear: () => void;
} {
  const cache = new Map<K, V>();
  
  return {
    get(key: K) {
      const value = cache.get(key);
      if (value !== undefined) {
        // Move to end (most recently used)
        cache.delete(key);
        cache.set(key, value);
      }
      return value;
    },
    set(key: K, value: V) {
      if (cache.size >= maxSize) {
        // Remove oldest entry
        const firstKey = cache.keys().next().value;
        if (firstKey !== undefined) {
          cache.delete(firstKey);
        }
      }
      cache.set(key, value);
    },
    clear() {
      cache.clear();
    },
  };
}

/**
 * Frame rate monitor for debugging
 */
export class FPSMonitor {
  private frames = 0;
  private lastTime = performance.now();
  private fps = 60;
  private rafId: number | null = null;

  start(callback?: (fps: number) => void) {
    const loop = () => {
      this.frames++;
      const now = performance.now();
      
      if (now - this.lastTime >= 1000) {
        this.fps = Math.round((this.frames * 1000) / (now - this.lastTime));
        this.frames = 0;
        this.lastTime = now;
        callback?.(this.fps);
      }
      
      this.rafId = requestAnimationFrame(loop);
    };
    
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  getFPS() {
    return this.fps;
  }
}
