import Link from "next/link"

// "← GO BACK" over the full-width rule — the ← is a typed character, not an
// icon (icon-inventory.md).
export function BackLink() {
  return (
    <Link href="/blog" className="back text-mono-label">
      ← Go back
    </Link>
  )
}
