"use client"

import { Wifi, WifiOff, Zap } from "lucide-react"

interface NetworkStatusProps {
  bandwidth?: number
  mode?: string
}

export function NetworkStatus({ bandwidth, mode }: NetworkStatusProps) {
  let icon = <Wifi className="w-4 h-4" />
  let label = "Good"
  let color = "text-green-500"

  if (!bandwidth) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <WifiOff className="w-4 h-4" />
      </div>
    )
  }

  if (bandwidth < 150) {
    icon = <WifiOff className="w-4 h-4" />
    label = "Poor"
    color = "text-destructive"
  } else if (bandwidth < 300) {
    icon = <Zap className="w-4 h-4" />
    label = "Fair"
    color = "text-yellow-500"
  }

  return (
    <div className={`flex items-center gap-2 text-xs font-medium ${color}`}>
      {icon}
      <span className="hidden sm:inline">{bandwidth} kbps</span>
    </div>
  )
}
