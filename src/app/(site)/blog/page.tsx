import type { Metadata } from "next"
import { getImageProps } from "next/image"
import ReactDOM from "react-dom"
import { PostCard } from "@/components/PostCard"
import { orderByCover } from "@/lib/order-posts"
import { fetchBlog } from "@/sanity/fetch"
import { composeImageProps } from "@/sanity/image"
import { BlogList } from "./components/BlogList"
import { BlogScroll } from "./components/BlogScroll"
import { HeroGlow } from "./components/HeroGlow"

// The /post hero is a larger download than the featured card cover (different
// `sizes`), so route prefetch alone doesn't warm it. Preload it at hero
// resolution so the shared-element morph lands on a decoded image, not a decode
// beat. ponytail: eager preload of the single featured hero — if it ever
// competes with this page's LCP, switch to a hover/viewport-triggered preload
// on the card instead.
function preloadFeaturedHero(cover: unknown) {
  if (!cover) return
  const { props } = getImageProps({
    ...composeImageProps(cover),
    alt: "",
    sizes:
      "(min-width: 1920px) 1372px, calc(65.75vw + 110px)",
  })
  ReactDOM.preload(props.src, {
    as: "image",
    imageSrcSet: props.srcSet,
    imageSizes: props.sizes,
  })
}

// Title/description/OG inherit from the root layout's singleton metadata.
export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
}

// The index: one BLOG_QUERY fetch; the featured card (editor pick, falling
// back to newest in the query) is pulled out of the grid below so the post
// isn't shown twice — one card, one clean shared-element morph into /post.
export default async function BlogPage() {
  const { blog, posts, categories } = await fetchBlog()
  preloadFeaturedHero(blog.featured.cover)
  return (
    <main className="blog">
      <BlogScroll />
      <section className="blog-hero">
        <HeroGlow />
        <h1 className="text-display">{blog.heroHeading}</h1>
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
                Read full blog post
              </PostCard.Action>
            </PostCard.Body>
          </PostCard.Root>
        </div>
      </section>
      <section className="blog-list" data-invert-surface>
        <h2 className="text-display">{blog.listHeading}</h2>
        <BlogList
          posts={orderByCover(
            posts.filter(
              (post) => post.slug !== blog.featured.slug,
            ),
          )}
          categories={categories}
        />
      </section>
    </main>
  )
}
