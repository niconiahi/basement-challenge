# basement blog challenge

A Figma blog design brought to life with Next.js (App Router), TypeScript,
Tailwind CSS v4, and Sanity — one repo, one Vercel deploy serving both the site
and the CMS.

- **Live site:** _<deployment URL>_
- **Studio (CMS):** _<deployment URL>_`/studio`
- **Repo:** _<repo URL>_

## Getting started

```bash
pnpm install
pnpm dev
```

Requires a `.env.local` with `NEXT_PUBLIC_SANITY_PROJECT_ID`,
`NEXT_PUBLIC_SANITY_DATASET`, and `SANITY_WEBHOOK_SECRET`. Seed the dataset with
`pnpm dlx sanity dataset import seed/production.ndjson production`.

## Implemented features

- **Two routes from the Figma**, each with a mobile and a desktop layout: `/blog`
  (hero, featured post, category filter, post grid) and `/post/[slug]` (back
  link, title/date/authors/categories, hero image, rich body, prev/next, related
  posts). `/` permanently redirects to `/blog`.
- **Everything editorial is in Sanity** — posts, categories, authors, and all
  page chrome (header, footer, SEO metadata, the blog hero/featured picks) as
  singletons. Nothing copy-like is hard-coded.
- **Rich body** (Portable Text): paragraphs, h2s, images, bullet lists, an
  external-link annotation, and an attributed quote (name + role).
- **Category filter** — client-side tabs that narrow the already-delivered post
  list, no round-trip; `aria-current` marks the active tab.
- **Load more** — reveals the next batch of cards from the static list and hides
  when the list is exhausted.
- **Computed navigation** — related posts (shared category, back-filled to 3) and
  prev/next (by date) are derived, not hand-curated.
- **Embedded Sanity Studio at `/studio`** — the CMS link is the same deployment;
  it never touches the blog pages' performance budget.
- **Freshness without redeploys** — a publish in Studio fires a signed webhook
  that revalidates the affected tags; the next request serves fresh static HTML.
- **Per-post OG cards** generated at build with `next/og`; a singleton OG image
  covers the index.
- **Details**: shared-element view-transition morph from a blog card into the
  post hero, house black↔white inversion hovers, a drifting blog-hero glow, and
  self-hosted Geist / Geist Mono.

## Technical decisions

Depth lives in `docs/` — this is the short version.

- **Static-first for a perfect performance budget**: every page is prerendered,
  one GROQ round-trip per page at build/revalidate time, zero client data
  fetching on first paint, `next/image` throughout. Freshness rides on-demand
  revalidation, out of band of user requests, so "CMS-editable" costs the static
  budget nothing. (`docs/SYSTEM_DESIGN.md` §2, §5, §7.1)
- **Tailwind v4, CSS-first**: tokens in `@theme`, no config file. Design-system
  components are semantic CSS classes (`.button`, `.post-card`) over tiered
  role tokens; variants reassign tokens rather than raw values. The type-kit is
  `@utility` classes named after the Figma type styles. No cva / tailwind-merge /
  clsx. (`docs/IMPLEMENTATION_DECISIONS.md` §1–2)
- **One body grid**: the 12-column layout is declared once on `<body>`; every
  section re-enters via `subgrid`. (`docs/IMPLEMENTATION_DECISIONS.md` §3)
- **One `desktop` (64rem) breakpoint**, Utopia-style fluid type/space
  interpolating between the two Figma frames. (`docs/DYNAMIC_SIZE_UNIT.md`)
- **Types, not tests**: Sanity TypeGen emits exact query result types from schema
  + `defineQuery` strings; TypeScript + Biome + hand-run audits stand in for a
  test harness on a content site with almost no logic.

## Audits

Lighthouse (desktop preset, production build), recorded on both routes:

| Route          | Performance | Accessibility | Best practices | SEO |
| -------------- | ----------- | ------------- | -------------- | --- |
| `/blog`        | 100         | 96            | 100            | 100 |
| `/post/[slug]` | 100         | 96            | 100            | 100 |

- **Keyboard**: every control is a native focusable element (filter tabs and
  load-more are `<button>`s, cards/back/prev/next are links); a global
  `:focus-visible` accent outline makes focus visible everywhere. Studio excluded.
- **Reduced motion**: every animation (the view-transition morph and the
  blog-hero glow drift) collapses to no motion under
  `prefers-reduced-motion: reduce`.

## Trade-offs & caveats

- **Accessibility 96, not 100** — the only deduction is color contrast on the
  muted grey (`#666`, the Figma value) used for dates and footnote text on dark
  surfaces, which reads ~3.65:1 against black (AA wants 4.5:1). Kept the design's
  grey deliberately: a muted tone that clears AA on black is bright enough to
  stop reading as muted. Design fidelity chosen over the last 4 points, per the
  brief's "compromise scope, not polish."
- **Interactions are CSS view transitions, not GSAP/Motion yet** — the
  choreography library is deferred to a dedicated animation effort (decided
  against real DOM); today's motion is native shared-element transitions plus CSS.
  (`docs/SYSTEM_DESIGN.md` §7.3)
- **Published content only** — no draft preview mode; webhook revalidation
  already delivers the edit→live moment. A renamed slug 404s at its old URL.
  Search, RSS, comments, and author pages are out of scope (not in the design).
- **No custom domain** — `metadataBase` falls back to the Vercel production URL;
  swap for a `SITE_URL` env when a domain lands.

## Layout

Source lives under `src/` (`app`, `components`, `sanity`, `styles`, `assets`);
config files sit alone at the repo root. Lint and format with `pnpm lint` /
`pnpm format` (Biome). Design docs are under `docs/`.
