import * as v from "valibot"
import { client } from "@/sanity/client"
import {
  BLOG_QUERY,
  CATEGORY_QUERY,
  CATEGORY_SLUGS_QUERY,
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

// One source of truth for both blog surfaces: the index parses the whole
// schema, the category fetch omits `featured` (its query never selects it).
export const BLOG_SCHEMA = v.object({
  heroHeading: v.pipe(v.string(), v.nonEmpty()),
  listHeading: v.pipe(v.string(), v.nonEmpty()),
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

export async function fetchCategory(slug: string) {
  const result = await client.fetch(
    CATEGORY_QUERY,
    { slug },
    { next: { tags: [TAG.post] } },
  )
  const blog = v.parse(
    v.omit(BLOG_SCHEMA, ["featured"]),
    result.blog,
  )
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

export function fetchCategorySlugs() {
  return client.fetch(
    CATEGORY_SLUGS_QUERY,
    {},
    { next: { tags: [TAG.post] } },
  )
}

export function fetchPost(slug: string) {
  return client.fetch(
    POST_QUERY,
    { slug },
    { next: { tags: [TAG.post] } },
  )
}
