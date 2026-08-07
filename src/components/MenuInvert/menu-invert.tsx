"use client"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

// The mobile drawer hangs well below the header pill, over surfaces the
// pill's own trigger line (HeaderInvert) never sees. Each drawer link — and
// the CTA — gets its own 1px IntersectionObserver band pinned at its own
// vertical midline, so a [data-invert-surface] crossing it flips that link
// alone: the links invert one by one as a light surface passes behind them.
// Rebuilt on the popover's toggle event (closed drawer links have no boxes
// to measure) and on resize.
// ponytail: one observer per link — 7 at most, only while the drawer is
// open — mirrors HeaderInvert's exact-threshold approach.
export function MenuInvert() {
  // Surfaces are re-queried per route: they mount/unmount on client
  // navigation while this component stays mounted in the layout.
  const pathname = usePathname()
  useEffect(() => {
    const nav =
      document.querySelector<HTMLElement>(".header nav")
    const links =
      nav?.querySelectorAll<HTMLElement>("a") ?? []
    const surfaces = document.querySelectorAll(
      "[data-invert-surface]",
    )
    // Clear stale inversion carried over from the previous route before
    // bailing on a route with no surfaces (e.g. a post page).
    for (const el of links)
      el.removeAttribute("data-invert")
    if (!nav || !surfaces.length) return

    let ios: IntersectionObserver[] = []

    const build = () => {
      for (const io of ios) io.disconnect()
      ios = []
      for (const el of links) {
        const r = el.getBoundingClientRect()
        // drawer closed: the link has no box — nothing to observe
        if (!r.height) {
          el.removeAttribute("data-invert")
          continue
        }
        const line = r.top + r.height / 2
        const active = new Set<Element>()
        const io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (e.isIntersecting) active.add(e.target)
              else active.delete(e.target)
            }
            el.toggleAttribute(
              "data-invert",
              active.size > 0,
            )
          },
          {
            rootMargin: `-${line}px 0px -${innerHeight - line - 1}px 0px`,
          },
        )
        for (const s of surfaces) io.observe(s)
        ios.push(io)
      }
    }

    build()
    addEventListener("resize", build)
    nav.addEventListener("toggle", build)
    return () => {
      removeEventListener("resize", build)
      nav.removeEventListener("toggle", build)
      for (const io of ios) io.disconnect()
    }
  }, [pathname])
  return null
}
