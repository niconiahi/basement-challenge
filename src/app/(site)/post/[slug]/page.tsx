import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { BackLink } from "@/components/back-link"
import { CategoryChip } from "@/components/category-chip"
import { PostBody } from "@/components/post-body"
import { PrevNextLink } from "@/components/prev-next-link"
import { RelatedPosts } from "@/components/related-posts"
import { longDate } from "@/lib/date"
import { fetchPost, fetchSlugs } from "@/sanity/fetch"
import { composeImageProps } from "@/sanity/image"

export async function generateStaticParams() {
  const slugs = await fetchSlugs()
  return slugs.map((slug) => ({ slug }))
}

// Post metadata from POST_QUERY (deduped against the page's fetch); the OG
// image comes from the sibling opengraph-image.tsx file convention.
export async function generateMetadata({
  params,
}: PageProps<"/post/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const post = await fetchPost(slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/post/${slug}` },
  }
}

// One POST_QUERY fetch carries the whole page: header, body, and the onward
// navigation (prev/next by date and the 3 related posts, both computed in
// GROQ).
export default async function PostPage({
  params,
}: PageProps<"/post/[slug]">) {
  const { slug } = await params
  const post = await fetchPost(slug)
  if (!post) notFound()
  const cover = post.cover
    ? composeImageProps(post.cover)
    : null
  return (
    <main className="post">
      <div className="max-w-content mx-auto">
        <BackLink />
        <header className="post-header">
          <h1 className="text-heading">{post.title}</h1>
          <p className="lede text-lede">{post.excerpt}</p>
          <div className="meta">
            <p className="byline text-label">
              <time dateTime={post.date}>
                {longDate.format(new Date(post.date))}
              </time>
              <span className="dot" aria-hidden />
              {post.authors
                .map((author) => author.name)
                .join(", ")}
            </p>
            <div className="categories">
              {post.categories.map((category) => (
                <CategoryChip
                  key={category.slug}
                  category={category}
                />
              ))}
            </div>
          </div>
        </header>
        {cover && (
          <Image
            {...cover}
            alt=""
            className="hero"
            priority
            // the fluid container: clamp(366px, 65.75vw + 110px, 1372px)
            sizes="(min-width: 1920px) 1372px, calc(65.75vw + 110px)"
          />
        )}
        {post.body && <PostBody value={post.body} />}
        <PrevNextLink prev={post.prev} next={post.next} />
        <RelatedPosts posts={post.related} />
      </div>
    </main>
  )
}
