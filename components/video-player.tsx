"use client"

import { useEffect, useRef, useState } from "react"
import { X, Volume2, VolumeX, Play, Pause, ChevronUp, ChevronDown } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import type { Video } from "@/lib/types"
import { Button } from "@/components/ui/button"

interface VideoPlayerProps {
  video: Video
  bandwidth?: number
  recommended?: "text" | "audio" | "video"
  dataSaverMode: boolean
  onClose: () => void
  immersive?: boolean
  onNavigate?: (dir: "next" | "prev") => void
}

type PlaybackMode = "video" | "audio" | "text"

export function VideoPlayer({ video, bandwidth, recommended, dataSaverMode, onClose, immersive = false, onNavigate }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>("video")
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const previousModeRef = useRef<PlaybackMode>("video")

  // touch handling for swipe navigation
  const touchStartY = useRef<number | null>(null)
  const touchEndY = useRef<number | null>(null)

  useEffect(() => {
    let mode: PlaybackMode = "video"

    if (dataSaverMode) {
      mode = "text"
    } else if (bandwidth && bandwidth <= 150) {
      mode = "text"
    } else if (bandwidth && bandwidth < 300) {
      mode = "audio"
    } else {
      mode = "video"
    }

    if (mode !== previousModeRef.current) {
      previousModeRef.current = mode
      console.log(
        `[VideoPlayer] Mode switched: ${previousModeRef.current} -> ${mode} (bandwidth: ${bandwidth} kbps, data_saver: ${dataSaverMode})`,
      )
      apiClient.logEvent({
        event: "mode_switched",
        video_id: video.id,
        mode,
        bandwidth,
        data_saver: dataSaverMode,
      })
    }

    setPlaybackMode(mode)
  }, [bandwidth, recommended, dataSaverMode, video.id])

  const togglePlayback = () => {
    if (playbackMode === "video" && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    } else if (playbackMode === "audio" && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY
    touchEndY.current = null
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current == null) return
    touchEndY.current = e.changedTouches[0].clientY
    const delta = (touchStartY.current - (touchEndY.current || 0))
    const threshold = 50
    if (delta > threshold) {
      onNavigate?.("next")
    } else if (delta < -threshold) {
      onNavigate?.("prev")
    }
    touchStartY.current = null
    touchEndY.current = null
  }

  return (
    <div
      className={`fixed inset-0 bg-black/90 z-50 flex flex-col ${immersive ? "items-stretch justify-center" : "items-center justify-center"}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 text-white z-20">
        <h2 className="text-sm font-semibold line-clamp-2">{video.title}</h2>
        <div className="flex items-center gap-2">
          {immersive && (
            <div className="text-xs text-white/80 mr-2">{bandwidth ? `${bandwidth} kbps` : ""}</div>
          )}
          <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Content area */}
      <div className={`flex-1 flex ${immersive ? "items-center justify-center px-0" : "flex-col items-center justify-center px-4"}`}>
        {/* Video mode */}
        {playbackMode === "video" && video.video_low && (
          <div className={`${immersive ? "w-full h-full max-h-screen" : "w-full max-w-md aspect-video"} bg-black rounded-lg overflow-hidden relative flex items-center justify-center`}>
            <video
              ref={videoRef}
              src={video.video_low}
              className={`w-full h-full object-cover ${immersive ? "object-center" : "object-cover"}`}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              playsInline
              controls={!immersive}
            />
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-10">
                <Play className="w-16 h-16 text-white fill-white" />
              </div>
            )}
          </div>
        )}

        {/* Audio mode */}
        {playbackMode === "audio" && video.audio_only && (
          <div className={`${immersive ? "w-full max-w-none" : "w-full max-w-md"} space-y-6 flex flex-col items-center` }>
            <div className="aspect-square bg-gradient-to-br from-primary to-primary/50 rounded-lg flex items-center justify-center w-48 h-48">
              <Volume2 className="w-16 h-16 text-primary-foreground" />
            </div>
            <audio
              ref={audioRef}
              src={video.audio_only}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              controls
            />
          </div>
        )}

        {/* Text mode (transcript) */}
        {playbackMode === "text" && (
          <div className={`${immersive ? "w-full max-w-none p-6" : "w-full max-w-md p-6"}`}>
            <div className="p-6 bg-card rounded-lg max-h-96 overflow-y-auto">
              <p className="text-lg font-semibold mb-4 text-center">📄 Transcript</p>
              <p className="text-sm text-card-foreground leading-relaxed">{video.transcript}</p>
            </div>
          </div>
        )}

        {/* Playback controls */}
        <div className={`flex items-center gap-4 ${immersive ? "absolute bottom-8 left-0 right-0 justify-center z-30" : "w-full max-w-md justify-center"}`}>
          <Button onClick={togglePlayback} className="gap-2" size="lg">
            {isPlaying ? (
              <>
                <Pause className="w-5 h-5" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Play
              </>
            )}
          </Button>

          {(playbackMode === "video" || playbackMode === "audio") && (
            <Button variant="outline" onClick={() => setIsMuted(!isMuted)} size="sm">
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
          )}
        </div>

        {/* Immersive nav controls */}
        {immersive && (
          <>
            <button
              className="absolute top-1/2 left-2 -translate-y-1/2 bg-black/30 p-2 rounded-full z-40"
              aria-label="previous"
              onClick={() => onNavigate?.("prev")}
            >
              <ChevronDown className="w-6 h-6 text-white rotate-180" />
            </button>

            <button
              className="absolute top-1/2 right-2 -translate-y-1/2 bg-black/30 p-2 rounded-full z-40"
              aria-label="next"
              onClick={() => onNavigate?.("next")}
            >
              <ChevronUp className="w-6 h-6 text-white" />
            </button>
          </>
        )}
      </div>

      <div className="text-xs text-muted-foreground mt-4 text-center space-y-1 z-20">
        <p>
          Mode: <span className="font-semibold capitalize">{playbackMode}</span>
          {dataSaverMode && " (Data Saver)"}
        </p>
        {bandwidth && <p>Bandwidth: {bandwidth} kbps</p>}
        {recommended && <p>Recommended: {recommended}</p>}
      </div>
    </div>
  )
}
