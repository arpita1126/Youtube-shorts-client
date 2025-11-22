"use client"

import { useEffect, useState, useRef } from "react"
import { Play, Pause, Volume2, VolumeX } from "lucide-react"
import type { Video } from "@/lib/types"
import { Button } from "@/components/ui/button"

interface FeedCardProps {
  video: Video
  onPlay?: () => void
  dataSaverMode: boolean
  onOpenImmersive?: () => void
}

export function FeedCard({ video, onPlay, dataSaverMode, onOpenImmersive }: FeedCardProps) {
  const [cachedThumbnail, setCachedThumbnail] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const isMountedRef = useRef(true)

  // Determine playback mode based on bandwidth
  const getPlaybackMode = (): "video" | "audio" | "text" => {
    if (dataSaverMode) return "text"
    return "video"
  }

  const playbackMode = getPlaybackMode()

  useEffect(() => {
    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    const cacheKey = `ultralite_thumb_${video.id}`

    try {
      const cached = localStorage.getItem(cacheKey)
      if (cached && isMountedRef.current) {
        setCachedThumbnail(cached)
        return
      }
    } catch {
      // Ignore cache errors
    }

    const img = new Image()
    img.crossOrigin = "anonymous"

    const handleLoad = () => {
      if (!isMountedRef.current) return

      try {
        const canvas = document.createElement("canvas")
        canvas.width = 100
        canvas.height = 160

        const ctx = canvas.getContext("2d")
        if (ctx) {
          ctx.drawImage(img, 0, 0, 100, 160)
          const quality = dataSaverMode ? 0.5 : 0.8
          const dataUrl = canvas.toDataURL("image/jpeg", quality)

          if (isMountedRef.current) {
            try {
              localStorage.setItem(cacheKey, dataUrl)
            } catch {
              // Storage full
            }
            setCachedThumbnail(dataUrl)
          }
        }
      } catch (error) {
        console.warn("[v0] Thumbnail compression failed")
      }
    }

    const handleError = () => {
      // Fail silently
    }

    img.addEventListener("load", handleLoad)
    img.addEventListener("error", handleError)
    img.src = video.thumbnail

    return () => {
      img.removeEventListener("load", handleLoad)
      img.removeEventListener("error", handleError)
    }
  }, [video.id, video.thumbnail, dataSaverMode])

  const handlePlayClick = () => {
    onPlay?.()
    setIsPlaying(true)

    if (playbackMode === "video" && videoRef.current) {
      videoRef.current.play()
    } else if (playbackMode === "audio" && audioRef.current) {
      audioRef.current.play()
    }
  }

  const handlePauseClick = () => {
    setIsPlaying(false)
    if (videoRef.current) videoRef.current.pause()
    if (audioRef.current) audioRef.current.pause()
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
    if (videoRef.current) videoRef.current.muted = !isMuted
    if (audioRef.current) audioRef.current.muted = !isMuted
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <div className="w-full h-full max-w-[420px] mx-auto bg-card rounded-none overflow-hidden flex flex-col">
        <div className="relative flex-1 bg-black overflow-hidden group">
          {!isPlaying && cachedThumbnail ? (
            <img
              src={cachedThumbnail || "/placeholder.svg"}
              alt={video.title}
              className="w-full h-full object-cover object-center"
              loading="lazy"
            />
          ) : null}

          {isPlaying && playbackMode === "video" && video.video_low && (
            <video
              ref={videoRef}
              src={video.video_low}
              className="w-full h-full object-cover object-center"
              onEnded={() => setIsPlaying(false)}
              onPause={() => setIsPlaying(false)}
              playsInline
              autoPlay
              muted={isMuted}
              controls
            />
          )}

          {isPlaying && playbackMode === "audio" && video.audio_only && (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
              <Volume2 className="w-16 h-16 text-primary mb-4" />
              <audio
                ref={audioRef}
                src={video.audio_only}
                onEnded={() => setIsPlaying(false)}
                onPause={() => setIsPlaying(false)}
                muted={isMuted}
                controls
                autoPlay
                className="w-full px-4"
              />
            </div>
          )}

          {isPlaying && playbackMode === "text" && (
            <div className="w-full h-full flex flex-col items-center justify-start p-6 bg-card overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">📄 Transcript</h3>
              <p className="text-sm leading-relaxed text-card-foreground">{video.transcript}</p>
            </div>
          )}

          {!isPlaying && (
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
              <Button 
                onClick={handlePlayClick} 
                size="lg" 
                className="rounded-full w-16 h-16 p-0"
              >
                <Play className="w-6 h-6 fill-current" />
              </Button>
            </div>
          )}

          {isPlaying && (
            <div className="absolute inset-0 flex flex-col justify-between p-4">
              <div className="flex justify-start">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => onOpenImmersive && onOpenImmersive()} 
                  className="w-10 h-10 p-0 bg-black/50 hover:bg-black/70"
                  title="Fullscreen"
                >
                  ⛶
                </Button>
              </div>

              <div className="flex gap-2 justify-center">
                {isPlaying ? (
                  <Button 
                    onClick={handlePauseClick}
                    size="sm"
                    className="rounded-full w-12 h-12 p-0"
                    title="Pause"
                  >
                    <Pause className="w-5 h-5 fill-current" />
                  </Button>
                ) : (
                  <Button 
                    onClick={handlePlayClick}
                    size="sm"
                    className="rounded-full w-12 h-12 p-0"
                    title="Play"
                  >
                    <Play className="w-5 h-5 fill-current" />
                  </Button>
                )}

                {(playbackMode === "video" || playbackMode === "audio") && (
                  <Button 
                    onClick={toggleMute}
                    variant="outline"
                    size="sm"
                    className="rounded-full w-10 h-10 p-0"
                    title={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="absolute bottom-4 right-4 bg-black/80 text-white text-sm px-3 py-1 rounded-full">
            {video.duration}s
          </div>
        </div>

        <div className="p-4 bg-card border-t border-border">
          <h3 className="font-semibold text-lg line-clamp-2 text-card-foreground">{video.title}</h3>
          <p className="text-sm text-muted-foreground mt-2">{video.language}</p>
        </div>
      </div>
    </div>
  )
}
