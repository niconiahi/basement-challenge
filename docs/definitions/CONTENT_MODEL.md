# Content model

The Sanity schema is this project's API contract: every editorial decision the site renders is a field here, and the queries in `src/sanity/query.ts` are the only consumers. The schema lives in `src/sanity/schema/`, one file per type.

## Collections

There are three document collections. `post` carries `title`, a `slug` sourced from the title, an optional `cover` image, a required `date`, a required `summary` (the bold intro on the detail page), `categories` and `authors` as reference arrays (both required, minimum one), and a Portable Text `body`. The cover is optional because the design draws cards both with and without images and the card degrades gracefully. `category` is just `title` and `slug` — the filter tabs derive from these documents, so an editor adding a category adds a tab. `author` is deliberately minimal, a single `name`, but it is a reference rather than an inline string so the shape can grow a photo or bio in one place without a content migration.

One identity rule holds everywhere: `_id` is cache identity, `slug` is URL identity, and they never trade jobs.

## Portable Text vocabulary

The body supports exactly what the design draws and nothing more: paragraphs, `h2` headings, bullet lists, images, a `strong` decorator, an external-link annotation whose `href` is validated as an http(s) URL, and an attributed quote. The quote is a custom object rather than a bare blockquote style because the design's quotation carries a name and a job title:

```ts
defineArrayMember({
  name: "quote",
  title: "Attributed quote",
  type: "object",
  fields: [
    defineField({ name: "quote", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: "attribution", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "role", type: "string" }),
  ],
})
```

Rendering goes through `@portabletext/react` with a components map — `h2` to a type-kit class, images to `next/image`, the quote to its component — never a hand-rolled renderer.

## Singletons

Page chrome lives in five segregated singletons, each pinned in the Studio structure: `header` (nav links and CTA), `footer` (columns, copyright, the soda line), `metadata` (site title, description, OG image), `blog_page` (hero heading, list heading, the index microcopy — `featuredCta`, `allPosts`, `readMore`, `loadMore` — and `featured`, a reference to the spotlighted post), and `post_page` (the detail-page microcopy: `relatedHeading`, `readMore`, `prev`, `next`). Segregation won over one grab-bag `settings` document because each surface keeps its own cohesive shape at near-zero cost, which is also how Sanity's first-party templates and basement.studio's own production schema do it. Nothing copy-like is hard-coded anywhere in the site.

The featured post falls back to the newest post when the reference is unset, resolved inside the query with `coalesce`, and the grid deliberately excludes whichever post is featured.

## Computed relations

Nothing editorial curates navigation; it is all derived in GROQ inside `POST_QUERY`. Prev/next order by `date` with `_id` as the tie-breaker, so two posts sharing a date still produce a stable, non-overlapping chain:

```groq
"prev": *[_type == "post" && (date < ^.date || (date == ^.date && _id < ^._id))]
  | order(date desc, _id desc)[0]{title, "slug": slug.current},
"next": *[_type == "post" && (date > ^.date || (date == ^.date && _id > ^._id))]
  | order(date asc, _id asc)[0]{title, "slug": slug.current}
```

Related posts are the newest posts sharing at least one category with the current one, excluding itself, back-filled with the newest remaining posts so the section always shows three:

```groq
"related": array::unique([
  ...*[_type == "post" && _id != ^._id
      && count(categories[@._ref in ^.^.categories[]._ref]) > 0]
    | order(date desc)[0...3]${POST_CARD_FRAGMENT},
  ...*[_type == "post" && _id != ^._id]
    | order(date desc)[0...3]${POST_CARD_FRAGMENT}
])[0...3]
```

## Query layer

GROQ only, no GraphQL. Each page surface has one query returning its complete tree in a single round-trip: `BLOG_QUERY` (index copy, featured post, the skinny post list, categories), `POST_QUERY` (the full post plus prev/next, related, and the `post_page` microcopy), `CHROME_QUERY` (header, footer, metadata), and `SLUGS_QUERY` feeding `generateStaticParams`.

Result types come from Sanity TypeGen, never written by hand. Queries are declared with `defineQuery`, `pnpm typegen` runs `sanity schema extract --enforce-required-fields` and then `sanity typegen generate`, and the emitted `src/sanity/type.generated.ts` is checked in. The enforce flag matters: required schema fields become non-nullable result types, so the type system already knows a post has a title. The reference joins stay nullable in the generated types, which is why the fragments filter them at the source (`categories[defined(@->)]->`), and why the fetch layer in `src/sanity/fetch.ts` valibot-parses the singleton payloads — a missing chrome document or empty microcopy field fails loudly at build time instead of rendering blank strings.

Fragments are parameterless string constants composed by template interpolation at module scope, so the final query text is fixed and TypeGen can analyze it; anything dynamic enters as a GROQ parameter (`$slug`) at fetch time, never by manipulating fragment strings:

```ts
export const IMAGE_FRAGMENT =
  "asset->{url, metadata{dimensions, lqip}}"

export const POST_CARD_FRAGMENT = `{
  _id,
  title,
  "slug": slug.current,
  cover{${IMAGE_FRAGMENT}},
  date,
  summary,
  ${CATEGORY_REFS}
}`
```

`IMAGE_FRAGMENT` projects what `next/image` needs — URL, dimensions, and the `lqip` placeholder that becomes `placeholder="blur"` — and `composeImageProps` in `src/sanity/image.ts` flattens that projection into `{src, width, height, blurDataURL}` props.

## Seed

The dataset is reproducible from the repo: `seed/production.ndjson` plus its images recreates the Figma's posts one-to-one via `sanity dataset import`. The featured post carries the full drawn body; the others carry short bodies that together exercise every Portable Text feature, so the seed doubles as a rendering test fixture.
