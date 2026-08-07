import Link from "next/link"
import { BasementIcon } from "@/components/BasementIcon"
import { MenuIcon } from "@/components/MenuIcon"
import type { CHROME_QUERY_RESULT } from "@/sanity/type.generated"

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
                className="text-semibold-sm link-fill"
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
