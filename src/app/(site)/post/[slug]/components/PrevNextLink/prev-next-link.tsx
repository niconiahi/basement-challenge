import Link from "next/link"
import "./prev-next-link.css"

type Adjacent = { title: string; slug: string } | null

export function PrevNextLink({
  prev,
  next,
  text,
}: {
  prev: Adjacent
  next: Adjacent
  text: { prev: string; next: string }
}) {
  if (!prev && !next) return null
  return (
    <nav className="prev-next" aria-label="More posts">
      {prev && (
        <Link href={`/post/${prev.slug}`}>
          <span className="button secondary grey">
            {text.prev}
          </span>
          <span className="text-mono-md">
            {prev.title}
          </span>
        </Link>
      )}
      {next && (
        <Link href={`/post/${next.slug}`} className="next">
          <span className="text-mono-md">
            {next.title}
          </span>
          <span className="button secondary grey">
            {text.next}
          </span>
        </Link>
      )}
    </nav>
  )
}
