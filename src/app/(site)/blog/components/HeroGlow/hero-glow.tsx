"use client"
import { useEffect } from "react"

// Nudge the hero's orange glow toward the pointer. We only set two CSS vars
// (--glow-dx/--glow-dy in px) on the .blog-hero; the ::before reads them and
// CSS transitions do the smoothing, so no rAF loop. The glow drifts a bounded
// amount (parallax) instead of sticking to the cursor 1:1, which reads as the
// light reacting rather than following.
// ponytail: pointer-only, no lerp loop — CSS transition is the easing. Add a
// rAF/lerp only if the transition ever feels too linear.

const MAX_X = 140 // px the glow shifts at the horizontal edges
const MAX_Y = 70

export function HeroGlow() {
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    const hero =
      document.querySelector<HTMLElement>(".blog-hero")
    if (!hero) return
    const onMove = (e: PointerEvent) => {
      const dx = (e.clientX / innerWidth - 0.5) * 2 * MAX_X
      const dy = (e.clientY / innerHeight - 0.5) * 2 * MAX_Y
      hero.style.setProperty("--glow-dx", `${dx}px`)
      hero.style.setProperty("--glow-dy", `${dy}px`)
    }
    addEventListener("pointermove", onMove, {
      passive: true,
    })
    return () => removeEventListener("pointermove", onMove)
  }, [])

  return null
}
