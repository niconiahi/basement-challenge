// Parameterless string constants composed at module scope (NAMING §3):
// the final query text is fixed so TypeGen can analyze it; anything dynamic
// enters as a GROQ parameter ($slug) at fetch time.

export const IMAGE_FRAGMENT =
  "asset->{url, metadata{dimensions, lqip}}"

export const CATEGORY_FRAGMENT = `{title, "slug": slug.current}`

// `[defined(@->)]` drops dangling references (target unpublished/deleted)
// before dereferencing — otherwise they surface as null array elements
// that crash every unguarded `.map` downstream.
export const CATEGORY_REFS = `categories[defined(@->)]->${CATEGORY_FRAGMENT}`

export const POST_CARD_FRAGMENT = `{
  _id,
  title,
  "slug": slug.current,
  coverImage{${IMAGE_FRAGMENT}},
  date,
  excerpt,
  ${CATEGORY_REFS}
}`
