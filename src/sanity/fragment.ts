// Parameterless string constants composed at module scope (NAMING §3):
// the final query text is fixed so TypeGen can analyze it; anything dynamic
// enters as a GROQ parameter ($slug) at fetch time.

export const IMAGE_FRAGMENT =
  "asset->{url, metadata{dimensions, lqip}}"

export const CATEGORY_FRAGMENT = `{title, "slug": slug.current}`

export const POST_CARD_FRAGMENT = `{
  _id,
  title,
  "slug": slug.current,
  coverImage{${IMAGE_FRAGMENT}},
  date,
  excerpt,
  categories[]->${CATEGORY_FRAGMENT}
}`
