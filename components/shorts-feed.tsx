"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { useNetworkProfile } from "@/hooks/use-network-profile"
import { apiClient } from "@/lib/api-client"
import type { Video } from "@/lib/types"
import { VideoPlayer } from "./video-player"
import { FeedCard } from "./feed-card"
import { DataSaverToggle } from "./data-saver-toggle"
import { NetworkStatus } from "./network-status"
import { Spinner } from "@/components/ui/spinner"

const FEED_CACHE_KEY = "ultralite_feed_cache"
const FEED_CACHE_TTL = 60 * 60 * 1000

function getCachedFeedData(): Video[] | null {
  try {
    const cached = localStorage.getItem(FEED_CACHE_KEY)
    if (!cached) return null
    const { data, timestamp } = JSON.parse(cached)
    if (Date.now() - timestamp > FEED_CACHE_TTL) {
      localStorage.removeItem(FEED_CACHE_KEY)
      return null
    }
    return data
  } catch {
    return null
  }
}

function setCachedFeedData(feed: Video[]): void {
  try {
    localStorage.setItem(
      FEED_CACHE_KEY,
      JSON.stringify({
        data: feed,
        timestamp: Date.now(),
      }),
    )
  } catch {
    console.warn("[v0] Cache storage full")
  }
}

function clearOldCacheData(): void {
  try {
    const cached = localStorage.getItem(FEED_CACHE_KEY)
    if (cached) {
      const { timestamp } = JSON.parse(cached)
      if (Date.now() - timestamp > FEED_CACHE_TTL) {
        localStorage.removeItem(FEED_CACHE_KEY)
      }
    }
  } catch {
    // Ignore
  }
}

function calculateItemsToLoad(bandwidth: number | null, dataSaverMode: boolean): number {
  if (dataSaverMode) return 5
  if (!bandwidth) return 10
  if (bandwidth < 100) return 3
  if (bandwidth < 150) return 5
  if (bandwidth < 300) return 8
  if (bandwidth < 500) return 12
  return 20
}

export function ShortsFeed() {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null)
  const [feed, setFeed] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [dataSaverMode, setDataSaverMode] = useState(false)
  const [textOnly, setTextOnly] = useState(false)
  const [offline, setOffline] = useState(false)

  const { bandwidth, recommended, loading: networkLoading } = useNetworkProfile()
  const feedContainerRef = useRef<HTMLDivElement>(null)
  const initCountRef = useRef(0)

  useEffect(() => {
    if (networkLoading || bandwidth === null) {
      return
    }

    let isMounted = true
    initCountRef.current += 1
    const currentInit = initCountRef.current

    const safeUpdate = (fn: () => void) => {
      if (isMounted && currentInit === initCountRef.current) {
        fn()
      }
    }

    const fetchFeed = async () => {
      try {
        clearOldCacheData()

        const cached = getCachedFeedData()
        if (cached && cached.length > 0) {
          safeUpdate(() => setFeed(cached))
        }

        const itemsToLoad = calculateItemsToLoad(bandwidth, dataSaverMode)
        const response = await apiClient.getFeed({
          limit: itemsToLoad,
          bandwidth: bandwidth || 500,
          dataSaver: dataSaverMode,
        })

        if (response.videos && response.videos.length > 0) {
          safeUpdate(() => {
            setFeed(response.videos)
            setCachedFeedData(response.videos)
            setOffline(false)
          })
        }
      } catch (error) {
        console.warn("[v0] Feed fetch failed, using offline cache")

        const cached = getCachedFeedData()
        if (cached && cached.length > 0) {
          safeUpdate(() => {
            setFeed(cached)
            setOffline(true)
          })
        }
      } finally {
        safeUpdate(() => setLoading(false))
      }
    }

    fetchFeed()

    return () => {
      isMounted = false
    }
  }, [bandwidth, dataSaverMode, networkLoading])

  useEffect(() => {
    if (bandwidth === null) return

    if (bandwidth < 150) {
      setTextOnly(true)
    } else if (bandwidth > 400) {
      setTextOnly(false)
    }
  }, [bandwidth])

  useEffect(() => {
    if (feed.length === 0 || offline) {
      return
    }

    // Fire and forget - don't wait for response
    apiClient
      .logEvent({
        event: offline ? "offline_usage" : "feed_loaded",
        bandwidth: bandwidth ?? undefined,
        mode: recommended,
        data_saver: dataSaverMode,
      })
      .catch(() => {
        // Silently ignore logging errors
      })
  }, [feed.length, offline, bandwidth, recommended, dataSaverMode])

  const handlePlayClick = useCallback(
    (video: Video) => {
      apiClient
        .logEvent({
          event: "playback_started",
          video_id: video.id,
          bandwidth: bandwidth ?? undefined,
          data_saver: dataSaverMode,
          mode: recommended,
        })
        .catch(() => {})
    },
    [bandwidth, dataSaverMode, recommended],
  )

  const openImmersive = (video: Video) => {
    setSelectedVideo(video)
    // Open fullscreen modal only when explicitly requested
    apiClient.logEvent({ event: "playback_started", video_id: video.id, bandwidth: bandwidth ?? undefined, data_saver: dataSaverMode, mode: recommended }).catch(() => {})
  }

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-background">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h1 className="text-lg font-bold">UltraLite Shorts</h1>
        <div className="flex items-center gap-3">
          {offline && (
            <span className="text-xs bg-destructive text-destructive-foreground px-2 py-1 rounded">Offline</span>
          )}
          <NetworkStatus bandwidth={bandwidth ?? undefined} mode={recommended} />
          <DataSaverToggle 
            enabled={dataSaverMode} 
            onChange={(newValue) => {
              setDataSaverMode(newValue)
            }} 
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div 
          className="h-full overflow-y-scroll snap-y snap-mandatory scroll-smooth"
          ref={feedContainerRef}
          style={{ scrollBehavior: 'smooth' }}
        >
          {textOnly && bandwidth && bandwidth < 150 && (
            <div className="sticky top-0 bg-destructive text-destructive-foreground p-2 text-xs text-center z-10">
              ⚠️ Low bandwidth - Text-only mode active ({bandwidth} kbps)
            </div>
          )}

          {textOnly ? (
            <div className="space-y-2 p-2">
              {feed.map((video) => (
                <button
                  key={video.id}
                  onClick={() => handlePlayClick(video)}
                  className="w-full p-3 bg-card text-card-foreground rounded-lg text-left hover:bg-muted snap-center transition-colors text-sm"
                >
                  <div className="font-semibold line-clamp-2">{video.title}</div>
                  <div className="text-muted-foreground text-xs mt-1">
                    {video.duration}s • {video.language}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            feed.map((video) => (
              <div 
                key={video.id} 
                className="h-screen w-screen snap-start snap-always flex items-center justify-center bg-white"
              >
                <div className="w-full h-full flex flex-col items-center justify-center">
                  <FeedCard
                    video={video}
                    onPlay={() => handlePlayClick(video)}
                    dataSaverMode={dataSaverMode}
                    onOpenImmersive={() => openImmersive(video)}
                  />
                </div>
              </div>
            ))
          )}

          {feed.length === 0 && !loading && (
            <div className="h-screen w-screen flex items-center justify-center text-muted-foreground">
              <p>No videos available</p>
            </div>
          )}
        </div>

        {selectedVideo && (
          <VideoPlayer
            video={selectedVideo}
            bandwidth={bandwidth ?? undefined}
            recommended={recommended}
            dataSaverMode={dataSaverMode}
            onClose={() => setSelectedVideo(null)}
            immersive={true}
          />
        )}
      </div>
    </div>
  )
}
