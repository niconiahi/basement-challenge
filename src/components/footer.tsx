import Image from "next/image"
import Link from "next/link"
import wordmark from "@/assets/footer-wordmark.svg"
import { SodaIcon } from "@/components/soda-icon"
import type { CHROME_QUERY_RESULT } from "@/sanity/type.generated"

export function Footer({
  footer,
}: {
  footer: CHROME_QUERY_RESULT["footer"]
}) {
  if (!footer) return null
  return (
    <footer className="footer">
      <div className="columns">
        {footer.columns.map((column) => (
          <nav key={column._key} aria-label={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link._key}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {/* decorative display art, not an icon component (icon-inventory.md) */}
      <Image className="wordmark" src={wordmark} alt="" />
      <div className="bottom">
        <p>{footer.copyright}</p>
        {footer.sodaLine && (
          <p className="soda">
            {footer.sodaLine}
            <SodaIcon />
          </p>
        )}
      </div>
    </footer>
  )
}
