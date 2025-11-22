import { type NextRequest, NextResponse } from "next/server"
import type { NetworkProfile } from "@/lib/types"

export async function GET(request: NextRequest): Promise<NextResponse<NetworkProfile>> {
  const userAgent = request.headers.get("user-agent") || ""

  const bandwidth_kbps = Math.floor(Math.random() * 600) + 50

  let recommended: "text" | "audio" | "video" = "video"
  if (bandwidth_kbps < 150) {
    recommended = "text"
  } else if (bandwidth_kbps < 300) {
    recommended = "audio"
  }

  const response: NetworkProfile = {
    bandwidth_kbps,
    recommended,
    latency_ms: Math.floor(Math.random() * 200) + 50,
    device_type: userAgent.includes("Mobile") ? "mobile" : "desktop",
  }

  return NextResponse.json(response)
}
