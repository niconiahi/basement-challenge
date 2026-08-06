import type { Metadata } from "next"
import { PostCard } from "@/components/PostCard"
import { orderByCover } from "@/lib/order-posts"
import { fetchBlog } from "@/sanity/fetch"
import { CategoryTabs } from "./components/CategoryTabs"
import { PostGrid } from "./components/PostGrid"

// Title/description/OG inherit from the root layout's singleton metadata.
export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
}

// The index: one BLOG_QUERY fetch; the featured card (editor pick, falling
// back to newest in the query) also stays in the grid below.
export default async function BlogPage() {
  const { blog, posts, categories } = await fetchBlog()
  return (
    <main className="blog">
      <section className="blog-hero">
        <h1 className="text-display">
          {blog.heroHeading}
        </h1>
        <div className="featured @container/featured">
          <PostCard.Root post={blog.featured}>
            <PostCard.Cover />
            <PostCard.Body>
              <PostCard.Date />
              <PostCard.Title />
              <PostCard.Categories />
              <PostCard.Summary />
              <PostCard.Action className="button secondary dark">
                Read full blog post
              </PostCard.Action>
            </PostCard.Body>
          </PostCard.Root>
        </div>
      </section>
      <section
        className="blog-list"
        data-invert-surface
      >
        <h2 className="text-display">
          {blog.listHeading}
        </h2>
        <CategoryTabs categories={categories} />
        <PostGrid posts={orderByCover(posts)} />
      </section>
    </main>
  )
}
