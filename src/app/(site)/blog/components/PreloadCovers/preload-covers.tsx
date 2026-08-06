"use client"

import { useEffect } from "react"
import { preloadCover } from "./preload"

// Warm every grid card's /post hero, but only once the page is idle so it never
// competes with this page's own load. ~6-7 images, fire-and-forget; Save-Data
// opts out so we don't spend a metered visitor's data on posts they may skip.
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
    const id = requestIdleCallback(() => {
      for (const cover of covers) preloadCover(cover)
    })
    return () => cancelIdleCallback(id)
  }, [covers])
  return null
}
