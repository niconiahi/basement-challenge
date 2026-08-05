import { defineQuery } from "next-sanity"
import {
  CATEGORY_FRAGMENT,
  IMAGE_FRAGMENT,
  POST_CARD_FRAGMENT,
} from "@/sanity/fragment"
import type { BLOG_QUERY_RESULT } from "@/sanity/type.generated"

// The skinny post every card consumes — aliased from the generated type,
// never hand-written (NAMING §4).
export type PostPreview =
  NonNullable<BLOG_QUERY_RESULT>["posts"][number]

export const BLOG_QUERY = defineQuery(`{
  "blog": *[_type == "blog"][0]{
    heroHeading,
    listHeading,
    "featured": coalesce(
      featured->${POST_CARD_FRAGMENT},
      *[_type == "post"] | order(date desc)[0]${POST_CARD_FRAGMENT}
    )
  },
  "posts": *[_type == "post"] | order(date desc)${POST_CARD_FRAGMENT},
  "categories": *[_type == "category"] | order(title asc)${CATEGORY_FRAGMENT}
}`)

export const CATEGORY_QUERY = defineQuery(`{
  "blog": *[_type == "blog"][0]{heroHeading, listHeading},
  "category": *[_type == "category" && slug.current == $slug][0]${CATEGORY_FRAGMENT},
  "posts": *[_type == "post" && $slug in categories[]->slug.current]
    | order(date desc)${POST_CARD_FRAGMENT},
  "categories": *[_type == "category"] | order(title asc)${CATEGORY_FRAGMENT}
}`)

export const POST_QUERY =
  defineQuery(`*[_type == "post" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  date,
  excerpt,
  coverImage{${IMAGE_FRAGMENT}},
  categories[]->${CATEGORY_FRAGMENT},
  authors[]->{name},
  body[]{
    ...,
    _type == "image" => {${IMAGE_FRAGMENT}},
    markDefs[]{...}
  },
  "prev": *[_type == "post" && date < ^.date] | order(date desc)[0]{title, "slug": slug.current},
  "next": *[_type == "post" && date > ^.date] | order(date asc)[0]{title, "slug": slug.current},
  "related": array::unique([
    ...*[_type == "post" && _id != ^._id
        && count(categories[@._ref in ^.^.categories[]._ref]) > 0]
      | order(date desc)[0...3]${POST_CARD_FRAGMENT},
    ...*[_type == "post" && _id != ^._id]
      | order(date desc)[0...3]${POST_CARD_FRAGMENT}
  ])[0...3]
}`)

export const CHROME_QUERY = defineQuery(`{
  "header": *[_type == "header"][0]{links, cta},
  "footer": *[_type == "footer"][0]{columns, copyright, sodaLine},
  "metadata": *[_type == "metadata"][0]{title, description, ogImage{${IMAGE_FRAGMENT}}}
}`)

// Resolves the URL's slug to the post's _id so the detail fetch can carry the
// `post:${_id}` cache tag (NAMING: _id is cache identity, slug is URL-only).
export const POST_ID_QUERY = defineQuery(
  `*[_type == "post" && slug.current == $slug][0]._id`,
)

// The posts a category/author publish touches — the webhook revalidates each
// one's `post:${_id}` tag.
export const REFERENCING_POST_IDS_QUERY = defineQuery(
  `*[_type == "post" && references($id)]._id`,
)

export const SLUGS_QUERY = defineQuery(
  `*[_type == "post" && defined(slug.current)].slug.current`,
)

export const CATEGORY_SLUGS_QUERY = defineQuery(
  `*[_type == "category" && defined(slug.current)].slug.current`,
)
