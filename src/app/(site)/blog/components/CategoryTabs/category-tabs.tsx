import Link from "next/link"
import "./category-tabs.css"

// Server-rendered filter tabs — real links to prerendered pages, active tab
// marked with aria-current (the .tabs CSS styles off it). Structural prop
// type so both blog queries' category shapes fit; labels uppercase via the
// mono-label role.
export function CategoryTabs({
  categories,
  active,
}: {
  categories: {
    title: string | null
    slug: string | null
  }[]
  active?: string
}) {
  return (
    <nav
      className="tabs text-mono-label"
      aria-label="Post categories"
    >
      <Link
        href="/blog"
        aria-current={active ? undefined : "page"}
      >
        All posts
      </Link>
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={`/blog/category/${category.slug}`}
          aria-current={
            active === category.slug ? "page" : undefined
          }
        >
          {category.title}
        </Link>
      ))}
    </nav>
  )
}
