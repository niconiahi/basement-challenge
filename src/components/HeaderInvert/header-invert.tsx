"use client"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

export function HeaderInvert() {
  const pathname = usePathname()
  useEffect(() => {
    const header =
      document.querySelector<HTMLElement>(".header")
    const surfaces = document.querySelectorAll(
      "[data-invert-surface]",
    )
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
