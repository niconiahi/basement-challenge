import Link from "next/link"
import { BasementIcon } from "@/components/BasementIcon"
import { MenuIcon } from "@/components/MenuIcon"
import type { CHROME_QUERY_RESULT } from "@/sanity/type.generated"

// Logo / nav / actions are the pill's three justify-between children. The nav
// is a native popover on mobile (opened by the hamburger, no JS) and
// `display: contents` at lg so its <ul> becomes the middle child inline.
// ponytail: the design draws no open-menu state — the popover panel is the
// minimal undrawn surface that keeps the mobile links keyboard-navigable.
export function Header({
  header,
}: {
  header: CHROME_QUERY_RESULT["header"]
}) {
  if (!header) return null
  return (
    <header className="header glass">
      <Link
        href="/"
        className="logo"
        aria-label="Home page"
      >
        <BasementIcon />
      </Link>
      <nav
        aria-label="Main"
        id="nav-menu"
        popover="auto"
        className="glass"
      >
        <ul>
          {header.links.map((link) => (
            <li key={link._key}>
              <Link
                href={link.href}
                className="text-semibold-sm link-tint"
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
        {/* the CTA rides inside the nav so it stays in the mobile drawer; at
            lg the nav is display:contents so it lands as the pill's right
            child. ponytail: keeping it here avoids duplicating the link */}
        {header.cta && (
          <Link
            href={header.cta.href}
            className="button primary dark"
          >
            {header.cta.label}
          </Link>
        )}
      </nav>
      <div className="actions">
        <button
          type="button"
          className="menu"
          popoverTarget="nav-menu"
          aria-label="Menu"
        >
          <MenuIcon />
        </button>
      </div>
    </header>
  )
}
