import "./category-tabs.css"

// Client-side filter tabs — buttons that narrow the in-memory post list, no
// navigation. Active tab marked with aria-current (the .tabs CSS styles off
// it); labels uppercase via the text-mono-md role.
export function CategoryTabs({
  categories,
  active,
  onSelect,
  text,
}: {
  categories: {
    title: string | null
    slug: string | null
  }[]
  active?: string
  onSelect: (slug?: string) => void
  text: { allPosts: string }
}) {
  return (
    <nav
      className="tabs text-mono-md"
      aria-label="Post categories"
    >
      <button
        type="button"
        aria-current={active ? undefined : "page"}
        onClick={() => onSelect(undefined)}
      >
        {text.allPosts}
      </button>
      {categories.map((category) => (
        <button
          key={category.slug}
          type="button"
          aria-current={
            active === category.slug ? "page" : undefined
          }
          onClick={() =>
            onSelect(category.slug ?? undefined)
          }
        >
          {category.title}
        </button>
      ))}
    </nav>
  )
}
