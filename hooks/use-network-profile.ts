"use client"

import { useEffect, useState } from "react"
import type { NetworkProfile } from "@/lib/types"
import { apiClient } from "@/lib/api-client"

export function useNetworkProfile() {
  const [bandwidth, setBandwidth] = useState<number | null>(null)
  const [recommended, setRecommended] = useState<"text" | "audio" | "video">("video")
  const [loading, setLoading] = useState(true)

  function getEffectiveTypeBandwidth(effectiveType: string): number {
    switch (effectiveType) {
      case "4g":
        return 1000
      case "3g":
        return 150
      case "2g":
        return 50
      case "slow-4g":
        return 100
      default:
        return 500
    }
  }

  function getRecommendedMode(bw: number): "text" | "audio" | "video" {
    if (bw < 150) return "text"
    if (bw < 300) return "audio"
    return "video"
  }

  useEffect(() => {
    const fetchNetworkProfile = async () => {
      try {
        const connection = (navigator as any).connection || (navigator as any).mozConnection
        if (connection && connection.effectiveType) {
          const effectiveType = connection.effectiveType
          const detectedBandwidth = getEffectiveTypeBandwidth(effectiveType)

          console.log(
            `[Network] DevTools throttling detected: ${effectiveType} = ${detectedBandwidth} kbps`,
          )

          setBandwidth(detectedBandwidth)
          setRecommended(getRecommendedMode(detectedBandwidth))

          const handleChange = () => {
            const newEffectiveType = connection.effectiveType
            const newBandwidth = getEffectiveTypeBandwidth(newEffectiveType)
            console.log(`[Network] Throttle changed: ${newEffectiveType} = ${newBandwidth} kbps`)
            setBandwidth(newBandwidth)
            setRecommended(getRecommendedMode(newBandwidth))
          }

          connection.addEventListener?.("change", handleChange)
          setLoading(false)

          return () => {
            connection.removeEventListener?.("change", handleChange)
          }
        }

        const profile: NetworkProfile = await apiClient.getNetworkProfile()
        console.log(`[Network] Backend API: ${profile.bandwidth_kbps} kbps (${profile.recommended} mode)`)
        setBandwidth(profile.bandwidth_kbps)
        setRecommended(profile.recommended)
      } catch {
        console.log("[Network] Using default: 500 kbps (video mode)")
        setBandwidth(500)
        setRecommended("video")
      } finally {
        setLoading(false)
      }
    }

    fetchNetworkProfile()
  }, [])

  return { bandwidth, recommended, loading }
}
