# NAMING — basement blog challenge

**Status: LOCKED** (2026-08-04). Companion to `SYSTEM_DESIGN.md` (architecture) and
`IMPLEMENTATION_DECISIONS.md` (mechanics): this doc locks the vocabulary — every name
the code spells out. Grilled and locked one-by-one in a single session. Changes require
revisiting the decision log below.

## 1. Casing conventions

- **Files: kebab-case, always singular** — `post-card.tsx`, `query.ts`, never
  `queries.ts` or `PostCard.tsx`. Exported component symbols are PascalCase
  (`export function PostCard`).
- **Directories: plural allowed** — `src/components`, `src/styles`, `src/assets`.
  The singular rule applies to files only.
- **Query constants: SCREAMING_SNAKE + `_QUERY` suffix** — Sanity TypeGen derives
  generated type names mechanically (`BLOG_QUERY` → `BLOG_QUERY_RESULT`).
- **GROQ fragments: SCREAMING_SNAKE + `_FRAGMENT` suffix** — they are module-scope
  compile-time string constants, same as queries; the suffix alone distinguishes
  composable projections from page contracts.
- **CSS component classes: kebab-case**, mirroring the component's file name.
  Modifiers are bare chained classes (`.button.dark`); state styles hang off ARIA
  attributes (`aria-current`) rather than state classes wherever an attribute exists.

## 2. Queries (`src/sanity/query.ts`)

| Constant | Surface |
|----------|---------|
| `BLOG_QUERY` | `/blog` index — hero copy, featured post, skinny post list, categories. Conceptual collision with the `blog` singleton accepted. |
| `CATEGORY_QUERY` | `/blog/category/[slug]` |
| `POST_QUERY` | `/post/[slug]` — full tree: body, prev/next, related |
| `CHROME_QUERY` | `header` + `footer` + `metadata` singletons |
| `SLUGS_QUERY`, `CATEGORY_SLUGS_QUERY` | the two `generateStaticParams` feeds |

## 3. Fragments (`src/sanity/fragment.ts`)

Plain string constants — no parameters. Fragments compose by template interpolation
at module scope (`POST_CARD_FRAGMENT` embeds the other two), so the final query text
is fixed and TypeGen can analyze it; anything dynamic enters as a GROQ parameter
(`$slug`, `$category`) at fetch time, never by manipulating fragment strings.

- `IMAGE_FRAGMENT` — `asset->{url, metadata{dimensions, lqip}}`
- `POST_CARD_FRAGMENT` — the skinny projection every card consumes (title, slug,
  cover, date, excerpt, categories)
- `CATEGORY_FRAGMENT` — `{title, slug}` for chips/tabs
- No `AUTHOR_FRAGMENT` — the `{name}` projection is inlined until the author shape
  grows.

## 4. Types and helpers

- **`PostPreview`** — the skinny post, aliased from the generated type, never
  hand-written: `type PostPreview = NonNullable<BLOG_QUERY_RESULT>["posts"][number]`.
  Named for what the shape is *for* (card previews), not the wire diet ("skinny").
  (`BLOG_QUERY_RESULT` is both what this sanity version's TypeGen emits and the
  preferred spelling — the originally assumed `BLOG_QUERYResult` is superseded.)
- **`composeImageProps`** (`src/sanity/image.ts`) — flattens the `IMAGE_FRAGMENT`
  result into `next/image` props (`{src, width, height, blurDataURL}`); return type
  inferred, no exported type. `getImageProps` rejected — `next/image` exports one.

## 5. React component inventory

| Component | Notes |
|-----------|-------|
| `Header` | nav bar; matches the `header` singleton it renders |
| `Footer` | |
| `PostCard` | **one** component for featured and grid cards (container query) |
| `CategoryChip` | category label on cards and detail |
| `CategoryTabs` | filter tab row — server-rendered links |
| `Button` | Dark/Light/Grey via CSS modifier classes |
| `PostGrid` | client component owning the 6-at-a-time reveal; LOAD MORE lives inside it, not its own component |
| `PostBody` | `@portabletext/react` wrapper + components map |
| `AttributedQuote` | PT custom quote object (quote, attribution, role) |
| `PrevNextLink` | prev/next navigation on detail |
| `RelatedPosts` | |
| `BackLink` | back-to-blog link on detail |
| `<Name>Icon` | inline Figma-exported SVG components (`ArrowIcon`, …) |

## 6. CSS component classes (`src/styles/components/*.css`)

`.button` (+ `.dark` / `.light` / `.grey` — Figma variant names, not semantic ranks),
`.post-card` (cover-less variant via `:has()`, no extra class), `.chip`, `.tabs`
(active tab via `aria-current`), `.header`, `.footer`, `.quote`, `.prose` (Portable
Text body rhythm; no typography plugin installed, so no collision).

Layout-only components (`PostGrid`) get no component class — utilities cover them.

## 7. Type-kit utilities (`src/styles/typography.css`)

Scheme: **`text-<role>`**, lower-kebab, roles named after Figma type styles; mono
styles carry a `mono-` infix. Provisional roster — exact roster read off the Typekit
frame when `typography.css` is built:

`text-display`, `text-heading`, `text-title`, `text-body`, `text-mono-label`

Never name a *color* token after a type role — `text-<x>` would collide.

## 8. File layout

```
src/sanity/
  client.ts            configured next-sanity client
  fetch.ts             tagged fetch functions (fetchBlog, fetchPost, …) — the
                       only place pages fetch from; tags per SYSTEM_DESIGN §5
  query.ts             the _QUERY constants
  fragment.ts          the fragments
  image.ts             composeImageProps
  type.generated.ts    checked-in TypeGen output (path set in sanity-typegen.json;
                       .generated marks it machine-owned)
  schema/              post.ts, category.ts, author.ts, header.ts, footer.ts,
                       metadata.ts, blog.ts, link.ts (shared {label, href}
                       object used by header + footer), index.ts
app/api/webhook/sanity/route.ts   → /api/webhook/sanity (route.ts is forced by
                                    Next.js; the directory carries the name — the
                                    caller, not the effect)
sanity.config.ts, sanity.cli.ts   repo root — both names and locations forced by
                                    Sanity's tooling (Studio config discovery and
                                    the CLI/typegen respectively)
seed/production.ndjson            seed dataset + images alongside
```

## 9. Env vars

`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` (Sanity's conventional
names), `SANITY_WEBHOOK_SECRET` (named after what it authenticates, matching the
webhook route; `SANITY_REVALIDATE_SECRET` rejected — "revalidate" is the effect, not
the caller).

## 10. Layout tokens (the grid family)

The page is one 12-column grid on `<body>` (see `IMPLEMENTATION_DECISIONS.md` §3). Its
tokens share the `-content` suffix so track, gap, and cap read as one family, and each
lives in the Tailwind namespace whose utility it should generate:

| Token | Namespace → utility | Role |
|-------|---------------------|------|
| `--grid-template-columns-content` | `--grid-template-columns-*` → `grid-cols-content` | the single track: `[start] repeat(12, minmax(0,1fr)) [end]` |
| `--gap-content` | `--gap-*` → `gap-content` | the inter-column gap |
| `--container-content` | width cap (family anchor) | the 1372 cap the grid centers within |
| `--spacing-inset` | `--spacing-*` → `p*-inset` | edge inset below the cap (renamed from `--spacing-gutter`) |
| `--breakpoint-desktop` | `--breakpoint-*` → `desktop:` | the sole breakpoint (64rem); default `sm`/`md`/`lg`/`xl` scale cleared |

Only two grid lines are named — `start` and `end` — bracketing both the mobile single
column and the twelve desktop tracks; interior placement uses numeric lines/spans.

Dropped: the old bespoke grid spelling (inline `grid-cols-12` + `gap-grid`) in favour of
the framework-native track/gap above, and the fixed article measure (`.prose`'s
`max-inline-size`) — the article now rides a `3 / 11` grid span instead of a width token.

## Decision log

| # | Decision | Choice |
|---|----------|--------|
| 1 | File casing | kebab-case files, PascalCase exported symbols |
| 2 | Query constants | SCREAMING_SNAKE + `_QUERY`; `BLOG_QUERY` (not `BLOG_INDEX_QUERY`) |
| 3 | Fragments | SCREAMING_SNAKE + `_FRAGMENT`: `IMAGE_FRAGMENT`, `POST_CARD_FRAGMENT`, `CATEGORY_FRAGMENT`; string constants, no parameters; no `AUTHOR_FRAGMENT` yet |
| 4 | Skinny post type | `PostPreview`, aliased from `BLOG_QUERYResult` |
| 5 | Image helper | `composeImageProps`, no exported type (`getImageProps` collides with `next/image`) |
| 6 | Component inventory | as §5; `PostCard` singular identity; LOAD MORE inside `PostGrid`; `PrevNextLink` |
| 7 | CSS classes | as §6; Figma variant names as modifiers; ARIA attributes over state classes |
| 8 | Type-kit | `text-<role>` scheme, `mono-` infix; roster from Typekit frame |
| 9 | File names | singular always; directories may be plural |
| 10 | Sanity dir | `client.ts` / `query.ts` / `fragment.ts` / `image.ts` / `schema/` / `type.generated.ts` |
| 11 | Webhook route | `app/api/webhook/sanity/route.ts` → `/api/webhook/sanity` |
| 12 | Env vars | Sanity conventional pair + `SANITY_WEBHOOK_SECRET` |
| 13 | Seed | `seed/production.ndjson`, images alongside |
| 14 | Sanity file additions (2026-08-04, revisited during 02-content) | `schema/link.ts` for the shared `{label, href}` object; `sanity.config.ts` + `sanity.cli.ts` at root, tool-forced like `route.ts` |
| 15 | Query-layer spellings (2026-08-04, revisited during 02-content) | `BLOG_QUERY_RESULT` — TypeGen's casing, confirmed preferred (`BLOG_QUERYResult` superseded); fragments flatten slugs to `"slug": slug.current` — the §3 field lists (`{title, slug}`) name fields, not literal projections |
| 16 | Fetch layer (2026-08-04, added during 02-content issue 04) | `src/sanity/fetch.ts` with `fetch<Surface>` functions (`fetchBlog`, `fetchCategory`, `fetchPost`, `fetchChrome`, `fetchSlugs`, `fetchCategorySlugs`) |
| 17 | Cache tags (2026-08-04, revised during 02-content issue 04) | per-post `post:${_id}` tags dropped — detail pages embed prev/next/related from the whole post set, so all post surfaces share the singular `post` tag; `POST_ID_QUERY` + `REFERENCING_POST_IDS_QUERY` deleted with them |
| 18 | Layout tokens (2026-08-06, body-grid) | `-content` grid family in native namespaces (`--grid-template-columns-content`, `--gap-content`, `--container-content`); `--spacing-gutter`→`--spacing-inset`; sole `--breakpoint-desktop` (default scale cleared); two named lines `start`/`end`; bespoke grid spelling + fixed article-measure width dropped (see §10) |
