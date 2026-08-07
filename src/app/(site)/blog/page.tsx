import type { Metadata } from "next"
import { PostCard } from "@/components/PostCard"
import { orderByCover } from "@/lib/order-posts"
import { fetchBlog } from "@/sanity/fetch"
import { BlogList } from "./components/BlogList"
import { BlogScroll } from "./components/BlogScroll"
import { HeroGlow } from "./components/HeroGlow"
import { PreloadCovers } from "./components/PreloadCovers"
import { preloadCover } from "./components/PreloadCovers/preload"

// Title/description/OG inherit from the root layout's singleton metadata.
export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
}

// The index: one BLOG_QUERY fetch; the featured card (editor pick, falling
// back to newest in the query) is pulled out of the grid below so the post
// isn't shown twice — one card, one clean shared-element morph into /post.
export default async function BlogPage() {
  const { blog, posts, categories } = await fetchBlog()
  // Eager-preload the featured hero (the likely first click) during SSR; the
  // grid heroes warm later, on idle, via <PreloadHeroes>.
  preloadCover(blog.featured.cover)
  return (
    <main className="blog">
      <BlogScroll />
      <PreloadCovers
        covers={posts.map((post) => post.cover)}
      />

      <section className="blog-hero">
        <HeroGlow />
        <h1 className="text-semibold-xl">
          {blog.heroHeading}
        </h1>
        <div className="featured @container/featured">
          <PostCard.Root post={blog.featured}>
            <PostCard.Cover />
            <PostCard.Body>
              <PostCard.Date />
              <PostCard.Title>
                <h2>{blog.featured.title}</h2>
              </PostCard.Title>
              <PostCard.Categories />
              <PostCard.Summary />
              <PostCard.Action className="button secondary dark">
                {blog.featuredCta}
              </PostCard.Action>
            </PostCard.Body>
          </PostCard.Root>
        </div>
      </section>
      <section className="blog-list" data-invert-surface>
        <h2 className="text-semibold-xl">
          {blog.listHeading}
        </h2>
        <BlogList
          posts={orderByCover(
            posts.filter(
              (post) => post.slug !== blog.featured.slug,
            ),
          )}
          categories={categories}
          text={{
            allPosts: blog.allPosts,
            readMore: blog.readMore,
            loadMore: blog.loadMore,
          }}
        />
      </section>
    </main>
  )
}
