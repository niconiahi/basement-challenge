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
import type { CHROME_QUERY_RESULT } from "@/sanity/type.generated"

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

export function fetchBlog() {
  return client.fetch(
    BLOG_QUERY,
    {},
    { next: { tags: [TAG.post] } },
  )
}

export function fetchCategory(slug: string) {
  return client.fetch(
    CATEGORY_QUERY,
    { slug },
    { next: { tags: [TAG.post] } },
  )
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
