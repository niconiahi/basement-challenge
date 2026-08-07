"use client"

import { useEffect } from "react"
import { preloadCover } from "./preload"

export function PreloadCovers({
  covers,
}: {
  covers: unknown[]
}) {
  useEffect(() => {
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean }
      }
    ).connection
    if (connection?.saveData) return
    const run = () => {
      for (const cover of covers) preloadCover(cover)
    }
    // ponytail: Safari has no requestIdleCallback, setTimeout fallback
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(run)
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(run, 200)
    return () => clearTimeout(id)
  }, [covers])
  return null
}
