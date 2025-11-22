"use client"

import { Zap, ZapOff } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DataSaverToggleProps {
  enabled: boolean
  onChange: (enabled: boolean) => void
}

export function DataSaverToggle({ enabled, onChange }: DataSaverToggleProps) {
  return (
    <Button
      variant={enabled ? "default" : "outline"}
      size="sm"
      onClick={() => onChange(!enabled)}
      className="gap-2"
      title="Toggle Data Saver Mode"
    >
      {enabled ? (
        <>
          <ZapOff className="w-4 h-4" />
          <span className="hidden sm:inline">Saver On</span>
        </>
      ) : (
        <>
          <Zap className="w-4 h-4" />
          <span className="hidden sm:inline">Saver Off</span>
        </>
      )}
    </Button>
  )
}
