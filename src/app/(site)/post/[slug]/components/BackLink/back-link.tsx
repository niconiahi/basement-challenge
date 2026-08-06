import Link from "next/link"
import "./back-link.css"

// "← GO BACK" over the full-width rule — the ← is a typed character, not an
// icon (icon-inventory.md).
export function BackLink() {
  return (
    <Link
      href="/blog"
      scroll={false}
      className="back text-mono-label"
    >
      ← Go back
    </Link>
  )
}
