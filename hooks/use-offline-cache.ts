"use client"

import { useCallback } from "react"
import type { Video } from "@/lib/types"

const FEED_CACHE_KEY = "ultralite_feed_cache"
const FEED_CACHE_TTL = 60 * 60 * 1000 // 1 hour
const THUMB_CACHE_PREFIX = "ultralite_thumb_"

export function useOfflineCache() {
  // Cache feed metadata for offline access
  const getCachedFeed = useCallback((): Video[] | null => {
    try {
      const cached = localStorage.getItem(FEED_CACHE_KEY)
      if (!cached) return null

      const { data, timestamp } = JSON.parse(cached)

      // Validate cache TTL
      if (Date.now() - timestamp > FEED_CACHE_TTL) {
        localStorage.removeItem(FEED_CACHE_KEY)
        return null
      }

      return data
    } catch {
      return null
    }
  }, [])

  const setCachedFeed = useCallback((feed: Video[]) => {
    try {
      const cacheData = {
        data: feed,
        timestamp: Date.now(),
      }
      localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(cacheData))
    } catch {
      // Storage quota exceeded - fail silently
      console.warn("[v0] Cache storage full")
    }
  }, [])

  // Cache individual thumbnails for offline viewing
  const getCachedThumbnail = useCallback((videoId: string): string | null => {
    try {
      return localStorage.getItem(`${THUMB_CACHE_PREFIX}${videoId}`)
    } catch {
      return null
    }
  }, [])

  const setCachedThumbnail = useCallback((videoId: string, dataUrl: string) => {
    try {
      localStorage.setItem(`${THUMB_CACHE_PREFIX}${videoId}`, dataUrl)
    } catch {
      // Storage quota exceeded
      console.warn("[v0] Thumbnail cache storage full")
    }
  }, [])

  // Clear old cache entries to free space
  const clearOldCache = useCallback(() => {
    try {
      const cached = localStorage.getItem(FEED_CACHE_KEY)
      if (cached) {
        const { timestamp } = JSON.parse(cached)
        if (Date.now() - timestamp > FEED_CACHE_TTL) {
          localStorage.removeItem(FEED_CACHE_KEY)
        }
      }
    } catch {
      // Ignore errors
    }
  }, [])

  return {
    getCachedFeed,
    setCachedFeed,
    getCachedThumbnail,
    setCachedThumbnail,
    clearOldCache,
  }
}
