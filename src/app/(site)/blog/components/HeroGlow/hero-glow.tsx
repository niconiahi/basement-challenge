"use client"
import { useEffect } from "react"

const MAX_X = 60
const MAX_Y = 30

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
