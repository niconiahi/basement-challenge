import type { Metadata } from "next"
import { CategoryTabs } from "@/components/category-tabs"
import { PostCard } from "@/components/post-card"
import { PostGrid } from "@/components/post-grid"
import { fetchBlog } from "@/sanity/fetch"

// Title/description/OG inherit from the root layout's singleton metadata.
export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
}

// The index: one BLOG_QUERY fetch; the featured card (editor pick, falling
// back to newest in the query) also stays in the grid below.
export default async function BlogPage() {
  const { blog, posts, categories } = await fetchBlog()
  return (
    <main>
      <section className="blog-hero">
        <div className="max-w-content mx-auto">
          <h1>{blog?.heroHeading}</h1>
          {blog?.featured && (
            <div className="featured @container/featured">
              <PostCard post={blog.featured} priority />
            </div>
          )}
        </div>
      </section>
      <section className="blog-list">
        <div className="max-w-content mx-auto">
          <h2>{blog?.listHeading}</h2>
          <CategoryTabs categories={categories} />
          <PostGrid posts={posts} />
        </div>
      </section>
    </main>
  )
}
