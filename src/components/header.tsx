import Link from "next/link"
import { BasementIcon } from "@/components/basement-icon"
import { MenuIcon } from "@/components/menu-icon"
import type { CHROME_QUERY_RESULT } from "@/sanity/type.generated"

// The nav links + CTA live in one wrapper that is a native popover on mobile
// (opened by the hamburger, no JS) and `display: contents` at lg, so the pill
// keeps the drawn logo/links/CTA justify-between. ponytail: the design draws
// no open-menu state — the popover panel is the minimal undrawn surface that
// keeps mobile keyboard-navigable.
export function Header({
  header,
}: {
  header: CHROME_QUERY_RESULT["header"]
}) {
  if (!header) return null
  return (
    <header className="header">
      <nav aria-label="Main">
        <Link
          href="/"
          className="logo"
          aria-label="basement — blog home"
        >
          <BasementIcon />
        </Link>
        <button
          type="button"
          className="menu"
          popoverTarget="nav-menu"
          aria-label="Menu"
        >
          <MenuIcon />
        </button>
        <div className="links" id="nav-menu" popover="auto">
          <ul>
            {header.links.map((link) => (
              <li key={link._key}>
                <Link
                  href={link.href}
                  className="text-ui-strong"
                  // ponytail: every page is a blog surface, so the seeded
                  // "/" (Blog) link is always the current section; derive
                  // from the pathname if more sections ever ship
                  aria-current={
                    link.href === "/" ? "page" : undefined
                  }
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {header.cta && (
            <Link
              href={header.cta.href}
              className="cta text-mono-label"
            >
              {header.cta.label}
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
