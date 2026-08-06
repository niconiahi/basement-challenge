"use client"
import { useEffect, useLayoutEffect } from "react"

// Restore the /blog scroll position when returning from a /post via the "Go
// back" link. That link is a push navigation (a fresh /blog entry), so the
// browser has no scroll to restore and Next would otherwise leave you at the
// top. We remember the last /blog scrollY in a module var (survives client
// navigation, resets on a full reload) and re-apply it in a *layout* effect —
// which runs inside the card→post view transition's update, before its new
// snapshot is captured — so the hero morphs into the on-screen card and you
// land where you left off. Pair with `scroll={false}` on the Go-back link so
// Next's scroll-to-top doesn't fight this.
// ponytail: module var over sessionStorage — no serialization, dies with the
// tab, and correctly no-ops on first load. Restore is consumed once so an
// unrelated later visit to /blog doesn't jump. Known gap: if you'd clicked
// "Load more", the grid remounts at 6 cards on return so a deep position clamps
// — fine for the default grid; persist the reveal window too if that matters.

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
