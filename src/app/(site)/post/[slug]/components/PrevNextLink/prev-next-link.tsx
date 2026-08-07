import Link from "next/link"
import "./prev-next-link.css"

// Structural type: POST_QUERY's prev/next projection.
type Adjacent = { title: string; slug: string } | null

// Prev/next by date (computed in GROQ — oldest has no prev, newest no next):
// grey secondary buttons with typed arrows; the mono title labels are
// desktop-only (hidden below 64rem here, matching the mobile frames).
export function PrevNextLink({
  prev,
  next,
}: {
  prev: Adjacent
  next: Adjacent
}) {
  if (!prev && !next) return null
  return (
    <nav className="prev-next" aria-label="More posts">
      {prev && (
        <Link href={`/post/${prev.slug}`}>
          <span className="button secondary grey">
            Previous
          </span>
          <span className="text-mono-button">
            {prev.title}
          </span>
        </Link>
      )}
      {next && (
        <Link href={`/post/${next.slug}`} className="next">
          <span className="text-mono-button">
            {next.title}
          </span>
          <span className="button secondary grey">
            Next
          </span>
        </Link>
      )}
    </nav>
  )
}
