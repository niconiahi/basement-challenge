# Queries + TypeGen

Status: done
Blocked by: 01

## Goal

Every page's data contract exists, typed by generated code.

## Tasks

- [x] `src/sanity/client.ts` — configured `next-sanity` client (CDN, published
      perspective).
- [x] `src/sanity/fragment.ts` — `IMAGE_FRAGMENT`
      (`asset->{url, metadata{dimensions, lqip}}`), `CATEGORY_FRAGMENT`
      (`{title, slug}`), `POST_CARD_FRAGMENT` (title, slug, coverImage, date,
      excerpt, categories) — parameterless string constants composed by template
      interpolation at module scope (NAMING §3).
- [x] `src/sanity/query.ts` — `BLOG_QUERY`, `CATEGORY_QUERY`, `POST_QUERY`
      (full tree: body, prev/next by `date`, related = shares ≥1 category,
      newest first, excluding self, back-filled to 3), `CHROME_QUERY`,
      `SLUGS_QUERY`, `CATEGORY_SLUGS_QUERY` — all via `defineQuery`, one query
      per page, GROQ parameters (`$slug`) only.
- [x] TypeGen: `sanity-typegen.json` targeting `src/sanity/type.generated.ts`;
      generate and commit; alias `PostPreview` from `BLOG_QUERYResult`.
- [x] `src/sanity/image.ts` — `composeImageProps` flattening the image fragment
      to `{src, width, height, blurDataURL}`.

## Done when

TypeGen output compiles and is committed; queries verified against a seeded
dataset in Vision (or after issue 03 lands).

## Comments

2026-08-04: Implemented. `BLOG_QUERY_RESULT` (not `BLOG_QUERYResult`) is what
this sanity version's TypeGen emits — `PostPreview` aliases from it in
`query.ts`. Slugs flattened to `"slug": slug.current` in fragments. Related
back-fill done in GROQ via `array::unique([...shared, ...newest])[0...3]`;
prev/next tie-break on equal dates not handled (seed dates are distinct).
`pnpm typegen` regenerates (schema.json is gitignored intermediate).
Vision verification deferred until issue 03 seeds the dataset.
