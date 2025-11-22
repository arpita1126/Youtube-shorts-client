import { type NextRequest, NextResponse } from "next/server"
import type { LogEvent } from "@/lib/types"

const events: LogEvent[] = []

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const event: LogEvent = {
      event: body.event,
      timestamp: Date.now(),
      bandwidth: body.bandwidth,
      video_id: body.video_id,
      data_saver: body.data_saver,
      mode: body.mode,
    }

    events.push(event)

    // Keep only last 1000 events
    if (events.length > 1000) {
      events.shift()
    }

    return NextResponse.json({ success: true, eventCount: events.length })
  } catch (error) {
    return NextResponse.json({ error: "Failed to log event" }, { status: 400 })
  }
}

export async function GET() {
  return NextResponse.json({ events, count: events.length })
}
