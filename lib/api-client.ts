import type { FeedResponse, NetworkProfile, LogEvent } from "./types"

class APIClient {
  private baseURL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_BASE_URL ? process.env.NEXT_PUBLIC_API_BASE_URL : ""

  // Fetch feed with adaptive parameters based on bandwidth and data saver
  async getFeed(options: {
    limit: number
    bandwidth: number
    dataSaver: boolean
  }): Promise<FeedResponse> {
    const params = new URLSearchParams({
      limit: options.limit.toString(),
      bandwidth: options.bandwidth.toString(),
      dataSaver: options.dataSaver.toString(),
    })

    const url = `${this.baseURL}/api/feed?${params}`

    const response = await fetch(url, {
      headers: { "Accept-Encoding": "gzip" },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch feed")
    }

    return response.json()
  }

  // Get network profile (bandwidth, recommended mode)
  async getNetworkProfile(): Promise<NetworkProfile> {
    const url = `${this.baseURL}/api/network-profile`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error("Failed to get network profile")
    }

    return response.json()
  }

  // Log user events (playback, mode switches, offline usage)
  async logEvent(event: Omit<LogEvent, "timestamp">): Promise<{ success: boolean }> {
    try {
      const url = `${this.baseURL}/api/events/log`
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
      })

      return response.json()
    } catch {
      // Fail silently for logging - don't disrupt UX
      return { success: false }
    }
  }

  // Get analytics (for debugging/dashboard)
  async getAnalytics(): Promise<{ events: LogEvent[]; count: number }> {
    const url = `${this.baseURL}/api/events/log`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error("Failed to get analytics")
    }

    return response.json()
  }
}

export const apiClient = new APIClient()
