export const IMAGE_FRAGMENT =
  "asset->{url, metadata{dimensions, lqip}}"

export const CATEGORY_FRAGMENT = `{title, "slug": slug.current}`

export const CATEGORY_REFS = `categories[defined(@->)]->${CATEGORY_FRAGMENT}`

export const POST_CARD_FRAGMENT = `{
  _id,
  title,
  "slug": slug.current,
  cover{${IMAGE_FRAGMENT}},
  date,
  summary,
  ${CATEGORY_REFS}
}`
