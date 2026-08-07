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
      saved = null
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      saved = window.scrollY
    }
    addEventListener("scroll", onScroll, { passive: true })
    return () => removeEventListener("scroll", onScroll)
  }, [])

  return null
}
