import Link from "next/link"
import "./back-link.css"

export function BackLink() {
  return (
    <Link
      href="/blog"
      scroll={false}
      className="back text-mono-md"
    >
      ← Go back
    </Link>
  )
}
