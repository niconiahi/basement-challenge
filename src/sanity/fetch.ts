import { client } from "@/sanity/client"
import {
  BLOG_QUERY,
  CATEGORY_QUERY,
  CATEGORY_SLUGS_QUERY,
  CHROME_QUERY,
  POST_QUERY,
  SLUGS_QUERY,
} from "@/sanity/query"

// Every fetch is tagged (SYSTEM_DESIGN §5): post content rides `posts`, chrome
// rides `chrome`. Detail pages carry `posts` too — their prev/next/related
// sections depend on the whole post set, so any post publish must refresh
// every detail page (revalidation is lazy, so this costs one refetch per page
// on its next visit).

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

export function fetchPost(slug: string) {
  return client.fetch(
    POST_QUERY,
    { slug },
    { next: { tags: ["posts"] } },
  )
}
