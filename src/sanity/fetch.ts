import { client } from "@/sanity/client"
import {
  BLOG_QUERY,
  CATEGORY_QUERY,
  CATEGORY_SLUGS_QUERY,
  CHROME_QUERY,
  POST_ID_QUERY,
  POST_QUERY,
  SLUGS_QUERY,
} from "@/sanity/query"

// Every fetch is tagged (SYSTEM_DESIGN §5): list queries `posts`, chrome
// queries `chrome`, detail queries `post:${_id}`. The webhook route
// revalidates these tags on publish.

export function fetchBlog() {
  return client.fetch(
    BLOG_QUERY,
    {},
    { next: { tags: ["posts"] } },
  )
}

export function fetchCategory(slug: string) {
  return client.fetch(
    CATEGORY_QUERY,
    { slug },
    { next: { tags: ["posts"] } },
  )
}

export function fetchChrome() {
  return client.fetch(
    CHROME_QUERY,
    {},
    { next: { tags: ["chrome"] } },
  )
}

export function fetchSlugs() {
  return client.fetch(
    SLUGS_QUERY,
    {},
    { next: { tags: ["posts"] } },
  )
}

export function fetchCategorySlugs() {
  return client.fetch(
    CATEGORY_SLUGS_QUERY,
    {},
    { next: { tags: ["posts"] } },
  )
}

// The detail tag is keyed by _id (survives slug renames) but the URL only
// carries the slug, and tags must be declared before the fetch — so resolve
// the id first, then tag the real fetch with it. The slug→id fetch rides the
// `posts` tag: a slug change is a post publish, which revalidates `posts`.
export async function fetchPost(slug: string) {
  const id = await client.fetch(
    POST_ID_QUERY,
    { slug },
    { next: { tags: ["posts"] } },
  )
  if (!id) return null
  return client.fetch(
    POST_QUERY,
    { slug },
    { next: { tags: [`post:${id}`] } },
  )
}
