"use client"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

export function MenuInvert() {
  const pathname = usePathname()
  useEffect(() => {
    const nav =
      document.querySelector<HTMLElement>(".header nav")
    const links =
      nav?.querySelectorAll<HTMLElement>("a") ?? []
    const surfaces = document.querySelectorAll(
      "[data-invert-surface]",
    )
    for (const el of links)
      el.removeAttribute("data-invert")
    if (!nav || !surfaces.length) return

    let ios: IntersectionObserver[] = []

    const build = () => {
      for (const io of ios) io.disconnect()
      ios = []
      for (const el of links) {
        const r = el.getBoundingClientRect()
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
