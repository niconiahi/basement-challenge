# basement blog challenge

A Figma blog design brought to life with Next.js (App Router), TypeScript, Tailwind CSS v4, and Sanity — one repo, one Vercel deploy serving both the site and the CMS.

- Live site: https://basement-challenge-virid.vercel.app
- Studio (CMS): https://basement-challenge-virid.vercel.app/studio
- Repo: https://github.com/niconiahi/basement-challenge

## How to review

The suggested path, in order:

1. Accept the GitHub invitation (`valebearzotti`) to this repo: https://github.com/niconiahi/basement-challenge.
2. Open the live site at https://basement-challenge-virid.vercel.app. It lands on `/blog` (the root redirects there). Click a card and watch it morph into the post page — cover into hero, title, summary, and meta traveling to their new positions. Try the category tabs, load more, and prev/next on a post.
3. Do a keyboard pass: tab through the index and a post. Every control is a native focusable element and focus is visible everywhere. If your OS has reduced motion enabled, every animation collapses to an instant swap.
4. Accept the Sanity invitation sent to `valentina@basement.studio` and log into the Studio at https://basement-challenge-virid.vercel.app/studio with that account — same deployment as the site.
5. Edit something and publish it: a post title, a category, or any chrome copy (header, footer, the blog hero heading — everything editorial is a document). Reload the live site; the change is there in seconds, with no redeploy. That round-trip is the architecture's whole thesis.
6. Run it locally if you want to poke the code:

   ```bash
   pnpm install
   pnpm dev
   ```

   Requires a `.env.local` with `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, and `SANITY_WEBHOOK_SECRET`. The dataset is reproducible from the repo: `pnpm dlx sanity dataset import seed/production.ndjson production`. Other scripts: `pnpm lint` / `pnpm format` (Biome), `pnpm test` (vitest), `pnpm typegen` (regenerates the Sanity query types).

7. Read the documentation below, in the order given.

## The documentation

Every technical decision lives in `docs/definitions/`, five documents that each own one area and are meant to be read in this order — each builds on the previous one:

1. [`ARCHITECTURE.md`](docs/definitions/ARCHITECTURE.md) starts at the top: the routes, the stack, the static rendering model, and the webhook revalidation pipeline you just exercised in step 5 — including why there are exactly two cache tags and what was deliberately left out.
2. [`CONTENT_MODEL.md`](docs/definitions/CONTENT_MODEL.md) is the data half: the Sanity schema as the API contract, the Portable Text vocabulary, the five chrome singletons you edited, the computed prev/next and related-post relations, and the typed query layer that connects it all to the pages.
3. [`STYLING.md`](docs/definitions/STYLING.md) is the visual half: the token architecture, components as CSS classes, the type-kit, fluid sizing between the two Figma frames, and the single 12-column body grid every section positions itself on.
4. [`NAMING.md`](docs/definitions/NAMING.md) is the vocabulary the other three assume: how files, queries, types, CSS classes, and env vars get their names.
5. [`VIEW_TRANSITIONS.md`](docs/definitions/VIEW_TRANSITIONS.md) closes with the signature detail: the card-to-post morph from step 2 — mechanism, choreography, why it plays forward only, and how it degrades.

The investigation notes that fed these decisions are under `docs/research/`.

## What's implemented

The two routes from the Figma, each with a mobile and a desktop layout: `/blog` (hero, featured post, category filter, post grid) and `/post/[slug]` (back link, title, date, authors, categories, hero image, rich body, prev/next, related posts). Everything editorial lives in Sanity — posts, categories, authors, and all page chrome as singletons — so nothing copy-like is hard-coded. The rich body covers paragraphs, h2s, images, bullet lists, validated external links, and an attributed quote with name and role.

Filtering and navigation are computed, not curated: the category tabs narrow the already-delivered post list client-side with no round-trip, load-more reveals the static list in batches, related posts derive from shared categories back-filled to three, and prev/next orders by date. Every page is static with one GROQ round-trip; freshness rides the webhook revalidation out of band of user requests, so CMS-editability costs the performance budget nothing. Per-post OG cards are generated at build with `next/og`.

The personality layer: the shared-element morph, the house black↔white inversion hovers, a pointer-tracking glow behind the blog hero, and self-hosted Geist / Geist Mono.

## Audits

Lighthouse (desktop preset, production build), recorded on both routes:

| Route          | Performance | Accessibility | Best practices | SEO |
| -------------- | ----------- | ------------- | -------------- | --- |
| `/blog`        | 100         | 96            | 100            | 100 |
| `/post/[slug]` | 100         | 96            | 100            | 100 |

## Trade-offs and caveats

Accessibility sits at 96, not 100, and the only deduction is color contrast on the muted grey (`#666`, the Figma value) used for dates and footnotes on dark surfaces, which reads about 3.65:1 against black where AA wants 4.5:1. The design's grey was kept deliberately — a muted tone bright enough to clear AA on black stops reading as muted — trading the last four points for design fidelity, per the brief's "compromise scope, not polish."

Interactions are native CSS view transitions rather than GSAP or Motion: the choreography library was deferred to a dedicated animation pass decided against real DOM, and the shared-element morph carries the interaction budget today. The morph also plays forward only — React deliberately skips view-transition animations on browser back (`docs/definitions/VIEW_TRANSITIONS.md` has the full story), so back is an instant swap with scroll position restored.

The site renders published content only; there is no draft preview mode, since webhook revalidation already delivers the edit-to-live moment. A renamed slug 404s at its old URL. Search, RSS, comments, and author pages are out of scope — none are in the design. There is no custom domain yet: `metadataBase` falls back to the Vercel production URL, to be swapped for a `SITE_URL` env when a domain lands.

## Layout

Source lives under `src/` (`app`, `components`, `sanity`, `styles`, `assets`, `lib`); config files sit alone at the repo root.
