"use client"
import { useEffect, useLayoutEffect } from "react"

let saved: number | null = null

const useIsoLayoutEffect =
  typeof window === "undefined"
    ? useEffect
    : useLayoutEffect

export function BlogScroll() {
  useIsoLayoutEffect(() => {
    if (saved != null) {
      window.scrollTo(0, saved)
    }
    return () => {
      saved = window.scrollY
    }
  }, [])

  return null
}
