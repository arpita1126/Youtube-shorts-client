import { type NextRequest, NextResponse } from "next/server"
import type { FeedResponse, Video } from "@/lib/types"

const SAMPLE_VIDEOS: Video[] = [
  {
  id: "1",
  title: "Tech Talk: Optimizing Web Performance",
  thumbnail: "/web-performance.jpg",
  video_low: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  audio_only: "/audio/performance-lesson.mp3",  // put your own local path
  transcript: "Discussion about improving web performance using caching, compression, and adaptive loading.",
  duration: 30,
  language: "English",
},
{
  id: "2",
  title: "Sintel Documentary Clip",
  thumbnail: "/sintel-doc.jpg",
  video_low: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  audio_only: "/audio/sintel-doc.mp3", // put your local audio path
  transcript: "A behind-the-scenes look at the Sintel open source movie production workflow.",
  duration: 90,
  language: "English",
},
{
  id: "3",
  title: "Tech Talk: Optimizing Web Performance",
  thumbnail: "/web-performance.jpg",
  video_low: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  audio_only: "/audio/performance-lesson.mp3",  // put your own local path
  transcript: "Discussion about improving web performance using caching, compression, and adaptive loading.",
  duration: 30,
  language: "English",
},
{
  id: "4",
  title: "Sintel Documentary Clip",
  thumbnail: "/sintel-doc.jpg",
  video_low: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  audio_only: "/audio/sintel-doc.mp3", // put your local audio path
  transcript: "A behind-the-scenes look at the Sintel open source movie production workflow.",
  duration: 90,
  language: "English",
},
{
  id: "11",
  title: "Tech Talk: Optimizing Web Performance",
  thumbnail: "/web-performance.jpg",
  video_low: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  audio_only: "/audio/performance-lesson.mp3",  // put your own local path
  transcript: "Discussion about improving web performance using caching, compression, and adaptive loading.",
  duration: 30,
  language: "English",
},
{
  id: "12",
  title: "Sintel Documentary Clip",
  thumbnail: "/sintel-doc.jpg",
  video_low: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  audio_only: "/audio/sintel-doc.mp3", // put your local audio path
  transcript: "A behind-the-scenes look at the Sintel open source movie production workflow.",
  duration: 90,
  language: "English",
}

]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const limit = Number.parseInt(searchParams.get("limit") || "10", 10)
  const dataSaverMode = searchParams.get("dataSaver") === "true"
  const bandwidth = Number.parseInt(searchParams.get("bandwidth") || "500", 10)

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 80))

  // Determine adaptive limit based on bandwidth and data saver
  let adaptiveLimit = limit
  if (dataSaverMode) {
    adaptiveLimit = Math.min(5, limit) // Max 5 items in data saver
  } else if (bandwidth < 100) {
    adaptiveLimit = Math.min(3, limit)
  } else if (bandwidth < 200) {
    adaptiveLimit = Math.min(5, limit)
  } else if (bandwidth < 400) {
    adaptiveLimit = Math.min(10, limit)
  }

  const videos = SAMPLE_VIDEOS.slice(0, adaptiveLimit)

  const response: FeedResponse = {
    videos: videos.map((v) => ({
      ...v,
      // In data saver mode, exclude video URLs to reduce payload
      video_low: dataSaverMode ? "" : v.video_low,
    })),
    count: videos.length,
    total: SAMPLE_VIDEOS.length,
    cacheable: true, // Client can cache this response
  }

  return NextResponse.json(response, {
    headers: {
      "Cache-Control": "public, max-age=300", // 5 minutes
    },
  })
}
