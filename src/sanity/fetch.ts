import * as v from "valibot"
import { client } from "@/sanity/client"
import {
  BLOG_QUERY,
  CHROME_QUERY,
  POST_QUERY,
  SLUGS_QUERY,
} from "@/sanity/query"
import type {
  BLOG_QUERY_RESULT,
  CHROME_QUERY_RESULT,
} from "@/sanity/type.generated"

// Every fetch is tagged (SYSTEM_DESIGN §5): post content rides `post`, chrome
// rides `chrome`. Detail pages carry `post` too: the guarantee is that no
// grid card or prev/next/related link can ever point at a nonexistent post —
// any publish/unpublish/delete refreshes every surface that could dangle
// (revalidation is lazy, so this costs one refetch per page on its next
// visit).

// The whole tag vocabulary — the webhook route revalidates these same
// constants, so the two sides can't drift apart.
export const TAG = {
  post: "post",
  chrome: "chrome",
} as const

// The featured sub-shape is type-trusted (spec rule): runtime enforces only
// non-nullness; the innards keep the generated card fragment type, parsed at
// the post card's image composer.
type Featured = NonNullable<
  NonNullable<BLOG_QUERY_RESULT["blog"]>["featured"]
>

// The whole blog index shape; categories filter the returned posts in-memory
// client-side, so there's no per-category fetch.
export const BLOG_SCHEMA = v.object({
  heroHeading: v.pipe(v.string(), v.nonEmpty()),
  listHeading: v.pipe(v.string(), v.nonEmpty()),
  featuredCta: v.pipe(v.string(), v.nonEmpty()),
  allPosts: v.pipe(v.string(), v.nonEmpty()),
  readMore: v.pipe(v.string(), v.nonEmpty()),
  loadMore: v.pipe(v.string(), v.nonEmpty()),
  featured: v.custom<Featured>(
    (x) => x !== null && typeof x === "object",
  ),
})

export async function fetchBlog() {
  const result = await client.fetch(
    BLOG_QUERY,
    {},
    { next: { tags: [TAG.post] } },
  )
  const blog = v.parse(BLOG_SCHEMA, result.blog)
  return { ...result, blog }
}

// The ogImage sub-shape is type-trusted: runtime enforces only non-nullness;
// the innards keep the generated query type and are fully parsed by the
// image-props composer.
type MetadataOgImage = NonNullable<
  NonNullable<CHROME_QUERY_RESULT["metadata"]>["ogImage"]
>

export const METADATA_SCHEMA = v.object({
  title: v.pipe(v.string(), v.nonEmpty()),
  description: v.pipe(v.string(), v.nonEmpty()),
  ogImage: v.custom<MetadataOgImage>(
    (x) => x !== null && typeof x === "object",
  ),
})

export async function fetchChrome() {
  const chrome = await client.fetch(
    CHROME_QUERY,
    {},
    { next: { tags: [TAG.chrome] } },
  )
  const metadata = v.parse(METADATA_SCHEMA, chrome.metadata)
  return { ...chrome, metadata }
}

export function fetchSlugs() {
  return client.fetch(
    SLUGS_QUERY,
    {},
    { next: { tags: [TAG.post] } },
  )
}

// The post_page singleton's labels, joined into POST_QUERY.
export const POST_PAGE_SCHEMA = v.object({
  relatedHeading: v.pipe(v.string(), v.nonEmpty()),
  readMore: v.pipe(v.string(), v.nonEmpty()),
  prev: v.pipe(v.string(), v.nonEmpty()),
  next: v.pipe(v.string(), v.nonEmpty()),
})

export async function fetchPost(slug: string) {
  const post = await client.fetch(
    POST_QUERY,
    { slug },
    { next: { tags: [TAG.post] } },
  )
  if (!post) return null
  const page = v.parse(POST_PAGE_SCHEMA, post.page)
  return { ...post, page }
}
