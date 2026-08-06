"use client"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

// Sticky header flips to dark-on-light while a light surface sits behind it.
// A 1px IntersectionObserver band pinned at the header's vertical midline is
// the trigger line; a [data-invert-surface] crossing it (backing the header
// halfway) turns inversion on.
// Rebuilt on resize because the header height (and so the line) is fluid.
// ponytail: observer over a scroll-driven CSS animation — landing the flip on
// the fluid header edge via timeline ranges is fragile and support-gated;
// this is exact and reads in one pass. Swap to a view-timeline if we ever
// want the swing scrubbed to scroll instead of a clean threshold.
export function HeaderInvert() {
  // Surfaces are re-queried per route: they mount/unmount on client
  // navigation while this component stays mounted in the layout.
  const pathname = usePathname()
  useEffect(() => {
    const header =
      document.querySelector<HTMLElement>(".header")
    const surfaces = document.querySelectorAll(
      "[data-invert-surface]",
    )
    // Clear stale inversion carried over from the previous route before
    // bailing on a route with no surfaces (e.g. a post page).
    header?.removeAttribute("data-invert")
    if (!header || !surfaces.length) return

    let io: IntersectionObserver
    const active = new Set<Element>()

    const build = () => {
      io?.disconnect()
      active.clear()
      const r = header.getBoundingClientRect()
      const line = r.top + r.height / 2
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) active.add(e.target)
            else active.delete(e.target)
          }
          header.toggleAttribute(
            "data-invert",
            active.size > 0,
          )
        },
        {
          rootMargin: `-${line}px 0px -${innerHeight - line - 1}px 0px`,
        },
      )
      for (const el of surfaces) io.observe(el)
    }

    build()
    addEventListener("resize", build)
    return () => {
      removeEventListener("resize", build)
      io?.disconnect()
    }
  }, [pathname])
  return null
}
