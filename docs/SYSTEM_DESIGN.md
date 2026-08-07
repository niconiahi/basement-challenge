# SYSTEM_DESIGN — basement blog challenge

**Status: LOCKED** (2026-08-04). Changes require revisiting the decision log below.

Structure adapted from the hellointerview.com framework: requirements → entities →
interface → data flow → high-level design → deep dives. Sections bend to the domain —
this is a content site, so the Sanity schema plays the role of the API contract.

## 1. Functional requirements

- Two routes, from the Figma (`Dev Challenge 2026`), each with desktop and mobile layouts:
  - `/blog` — index: hero copy, featured post card (date, title, category chips, excerpt,
    read-post CTA), section heading, category filter tabs
    (All Posts / Web Design / Development / Branding, derived from CMS data), post card grid.
    The grid shows 6 cards; **LOAD MORE** reveals the next 6 client-side from the
    already-delivered list (the index query returns skinny posts — no `body`), and the
    button hides when every post is visible.
  - `/post/[slug]` — post detail: back link, title, date, authors, category chips, excerpt,
    hero image, rich body, prev/next post navigation, 3 related posts.
- `/` issues a **permanent redirect to `/blog`** (`next.config.ts`). No invented home page.
- Category filtering is **URL-addressable and path-based**: `/blog/category/<slug>` is a
  prerendered static page per category; tabs show posts *containing* that category
  (posts carry multiple categories).

### Out of scope (deliberate)

- **Search, RSS, comments, author pages** — not drawn in the design.
- **Draft preview mode** — published content only. Webhook revalidation already delivers
  the "edit → publish → live in seconds" moment; preview drags in tokens, draft-mode
  cookies, and per-query perspective switching for a feature the brief never asks for.
- **Redirect-on-slug-change** — a renamed slug 404s at the old URL. Inherent to
  slug-as-URL; accepted.

## 2. Non-functional requirements

- **Performance**: Lighthouse target 100/100/100/100. Achieved structurally: fully static
  pages, one GROQ round-trip per page at build/revalidate time, zero client data fetching
  on first paint, `next/image` everywhere, Geist + Geist Mono self-hosted via `next/font`.
- **Accessibility**: fully keyboard-navigable, visible focus states, semantic landmarks.
  Every animation honors `prefers-reduced-motion` (reduce to opacity-only or nothing).
- **Freshness**: a publish in Sanity is visible on the live site within seconds, without a
  redeploy (see Data flow).
- **Editability**: all copy and content — including page chrome — lives in Sanity.
  Nothing editorial is hard-coded.

## 3. Core entities (Sanity content model)

### Collections

| Type | Fields |
|------|--------|
| `post` | `title`, `slug` (from title), `cover` (**optional** — the design shows cards with and without images; the card degrades gracefully), `date`, `excerpt` (the bold intro on the detail page), `categories[]` → refs to `category`, `authors[]` → refs to `author`, `body` (Portable Text) |
| `category` | `title`, `slug` — filter tabs derive from these documents, so an editor adding a category adds a tab |
| `author` | `name` — deliberately minimal; a reference (not a string) so the shape can grow (photo, bio) in one place without migration |

`body` Portable Text supports exactly what the design draws: paragraphs, **h2** headings,
**images**, **bullet lists**, an **external-URL link annotation** (`href`, validated as a
URL), and an **attributed quote** custom object (`quote`, `attribution`, `role`) —
the design's blockquote carries a name and job title, so a bare blockquote style is not enough.

### Singletons (one document each, pinned in Studio structure)

| Type | Owns |
|------|------|
| `header` | nav bar content |
| `footer` | footer content |
| `metadata` | SEO: site title, description, OG image |
| `blog_page` | `heroHeading`, `listHeading`, the index-page microcopy (`featuredCta`, `allPosts`, `readMore`, `loadMore`), and `featured`, a reference to the spotlighted `post` (falls back to the newest post when unset; the grid still includes it) |
| `post_page` | the detail-page microcopy: `relatedHeading`, `readMore`, `prev`, `next` |

Segregated singletons over one grab-bag `settings`: cohesion per surface, near-zero cost
(a few schema lines + a pinned Studio entry each). Grounded in ecosystem research —
Sanity's first-party templates and basement.studio's own production schema
(`research/sanity_global_content_modeling.md`).

Relational note: **`_id` is cache identity, `slug` is URL identity.** They never trade jobs.

## 4. Interface (the API contract)

- Query result types come from **Sanity TypeGen**: queries are written with `defineQuery`,
  `sanity typegen generate` emits exact result types from schema + query analysis, and the
  generated file is checked in. No hand-written result interfaces.
- **GROQ only** (no GraphQL). One query per page returning the complete tree in a single
  round-trip — post + joined authors/categories + related posts + chrome singletons.
- Related posts: **computed** — shares ≥1 category with the current post, newest first,
  excluding self, back-filled with newest posts to always show 3. No editorial field.
- Prev/next: **computed by `date`** order; the oldest post has no prev, the newest no next.
- **Sanity Studio embedded at `/studio`** (via `next-sanity`): one repo, one Vercel deploy,
  the three deliverable links (repo / site / CMS) come from a single deployment. The Studio
  is a client-only route; it does not touch the blog pages' performance budget.

## 5. Data flow (content pipeline)

```
Editor publishes in Studio (/studio)
  → Sanity webhook (fires on post/category/author/singleton publish)
    → Next.js route handler (validates webhook signature)
      → revalidateTag()
        → next request serves fresh static HTML from the CDN
```

- Pages are statically generated. Fetches are tagged:
  - post content (lists **and** detail pages): `post` (singular, per NAMING) — the safety guarantee: no
    surface can ever link to a nonexistent post. Grids, prev/next and related are
    all computed from the whole post set, so any publish/unpublish/delete refreshes
    every place a card or link could dangle; per-post surgical tags can't give that
    guarantee. Revalidation is lazy (one refetch per page on its next visit), so
    busting all posts costs ~nothing at blog scale (decided 2026-08-04, superseding
    the earlier `post:${_id}` per-detail tag)
  - chrome queries: `chrome`
- The webhook handler maps the changed document to tags: post/category/author
  publishes revalidate `post`; the blog singleton revalidates `chrome` + `post`
  (it carries the featured pick); the other singletons revalidate `chrome`.
- Fallback if webhook wiring fights us: time-based ISR (`revalidate: 60`). Pure SSG
  (rebuild-to-update) rejected — it makes the CMS feel fake.
- **Seed content**: a checked-in seed (ndjson + `sanity dataset import`, images exported
  from the Figma frames) recreates the Figma's posts one-to-one. The featured post carries
  the full drawn body; the others carry short bodies that together exercise every Portable
  Text feature (h2, bullet list, link, quote, image).

## 6. High-level design

- **Stack**: Next.js (App Router) + TypeScript + Tailwind CSS + **GSAP** + Sanity,
  deployed on Vercel. GSAP over Motion: it is basement.studio's own toolchain
  (verified in their shipped work — `research/basement_animation_library.md`).
- Server Components render everything; client components only where interactivity demands
  (filter tabs, animated surfaces, Studio).
- Design system thinking: a reusable type-kit mirroring the Figma Typekit frames
  (Geist scale), shared components (nav bar, footer, post card, buttons with
  Dark/Light/Grey variants) matching the Figma component sections.
- Images: Sanity asset CDN through `next/image`.

## 7. Deep dives

### 7.1 Freshness vs. static (resolved)
Covered in Data flow: static + tag-based on-demand revalidation. The design's whole
tension — CMS-editable yet Lighthouse-perfect — dissolves because revalidation happens
out-of-band of user requests.

### 7.2 Filter execution
Filtering is server-side and path-based. Each category is its own prerendered static
page (`/blog/category/[slug]`, `generateStaticParams` over `category` documents). A tab
click is a client navigation that fetches the target page's prerendered RSC payload from
the CDN. No live query, no client filter state.

### 7.3 Animation (deferred to its own spec)
System-level constraint only: GSAP, `prefers-reduced-motion` respected everywhere.
Choreography and library usage get a dedicated ANIMATION spec, written once the static
pages render — choreography is decided against real DOM.
Input material: `research/basement_animation_library.md`.

## Decision log

| # | Decision | Choice |
|---|----------|--------|
| 1 | Framework | hellointerview skeleton, sections bent to domain |
| 2 | Pages | `/blog`, `/post/[slug]`, mobile + desktop |
| 3 | Index features | category tabs only; filtering in scope |
| 4 | Root route | `/` → `/blog` permanent redirect |
| 5 | Freshness | SSG + webhook → on-demand revalidation |
| 6 | Preview | published-only; draft preview out of scope |
| 7 | Cache identity | ~~tags keyed by `_id`~~ revised 2026-08-04: one shared `post` tag for all post surfaces — guarantees no grid card or prev/next/related link ever points at a nonexistent post; slug stays URL-only |
| 8 | Post model | multi-category, optional cover, excerpt, PT body (p/h2/image/bullet-list/link/attributed-quote) |
| 9 | Authors | `author` documents, `authors[]` refs (extensible shape) |
| 10 | Related posts | computed by shared category, back-filled, always 3 |
| 11 | Prev/next | computed by date |
| 12 | Studio | embedded at `/studio`, single deploy |
| 13 | Chrome | segregated singletons: `header`, `footer`, `metadata`, `blog_page`, `post_page` |
| 14 | Filter execution | server-filtered, path-based `/blog/category/[slug]` static pages |
| 15 | `blog_page` singleton | kept (`heroHeading`, `listHeading`, `featured`, page microcopy) |
| 16 | Load-more button | client-side batch reveal: 6 per click from the static skinny-post list; hides when exhausted |
| 17 | Animation depth | dedicated spec, written once the static pages render |
| 18 | Featured post | `featured` ref on `blog` singleton; falls back to newest; grid still includes it |
| 19 | Query types | Sanity TypeGen over `defineQuery` strings; generated file checked in |
| 20 | Seed content | checked-in ndjson seed mirroring the Figma posts; bodies exercise every PT feature |
