/**
 * Simple In-Memory Cache for LLM Insights
 * Cache responses untuk 1 jam untuk mengurangi API calls
 */

interface CacheEntry<T> {
    data: T
    timestamp: number
    expiresAt: number
}

class InsightCache {
    private cache: Map<string, CacheEntry<unknown>> = new Map()
    private readonly defaultTTL = 60 * 60 * 1000 // 1 hour in milliseconds

    /**
     * Get cached item if exists and not expired
     */
    get<T>(key: string): T | null {
        const entry = this.cache.get(key)

        if (!entry) {
            return null
        }

        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key)
            return null
        }

        return entry.data as T
    }

    /**
     * Set cache item with optional custom TTL
     */
    set<T>(key: string, data: T, ttlMs?: number): void {
        const now = Date.now()
        this.cache.set(key, {
            data,
            timestamp: now,
            expiresAt: now + (ttlMs ?? this.defaultTTL),
        })
    }

    /**
     * Invalidate specific key
     */
    invalidate(key: string): void {
        this.cache.delete(key)
    }

    /**
     * Invalidate all entries for a region
     */
    invalidateRegion(regionId: number): void {
        const prefix = `insight_${regionId}_`
        for (const key of this.cache.keys()) {
            if (key.startsWith(prefix)) {
                this.cache.delete(key)
            }
        }
    }

    /**
     * Clear all cache
     */
    clear(): void {
        this.cache.clear()
    }

    /**
     * Get cache stats
     */
    stats(): { size: number; keys: string[] } {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys()),
        }
    }
}

// Singleton instance
export const insightCache = new InsightCache()

/**
 * Generate cache key for region insight
 */
export function getInsightCacheKey(regionId: number, type: 'llm' | 'rule'): string {
    return `insight_${regionId}_${type}`
}
