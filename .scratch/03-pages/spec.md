# Spec: pages

Status: open
Labels: ready-for-agent
Blocked by: 02-content
Locked inputs: `docs/SYSTEM_DESIGN.md` §1/§6/§7, `docs/IMPLEMENTATION_DECISIONS.md` §2–§4,
`docs/NAMING.md` §5–§7, research answers in `research/` beside this spec, `../01-foundation/research/`, and
`../02-content/research/`.

## Problem Statement

With tokens installed and typed content flowing, nothing yet renders: no component
exists, and neither route the design draws is built. This is the visible entirety of
the deliverable — everything before it exists to make this slice mechanical.

## Solution

The whole rendered site: the design-system components as CSS classes over role
tokens, the `/blog` index with category pages and load-more, the `/post/[slug]`
detail with its full body pipeline, and per-page OG/metadata — matching the four
Figma frames at their two breakpoints with everything between fluid.

## User Stories

1. As a visitor, I want the blog index with hero, featured post, filter tabs, and card grid, so that I can survey and enter the content.
2. As a visitor, I want category tabs as real links to prerendered category pages, so that filtering is instant, shareable, and works without JavaScript.
3. As a visitor, I want LOAD MORE to reveal six more cards per click and disappear when exhausted, so that the long list stays digestible.
4. As a visitor, I want the post page with title, meta, hero image, rich body, prev/next, and three related posts, so that reading and onward navigation are complete.
5. As a visitor on any device, I want one design that flips layout only at `lg` and flows fluidly everywhere else, so that no width gets a broken in-between.
6. As a keyboard user, I want every interactive element reachable and its focus visible, so that the site is fully navigable without a mouse.
7. As a motion-sensitive visitor, I want `prefers-reduced-motion` honored everywhere, so that nothing animates against my settings.
8. As a visitor on a slow connection, I want LQIP blur placeholders and prioritized above-the-fold images, so that loading feels composed, not jarring.
9. As a person sharing a post link, I want a per-post OG card in the site's typographic language, so that shares look designed.
10. As a search engine, I want correct metadata, semantic landmarks, and heading order on every page, so that the site indexes cleanly.
11. As a reviewer, I want cards with and without cover images to both look intentional, so that the optional-cover decision holds visually.
12. As the developer, I want one `PostCard` serving featured and grid via container query, so that the card has a single identity to maintain.

## Implementation Decisions

All locked; collected for this slice:

- Component inventory and names per NAMING §5 (`Header`, `Footer`, `PostCard`,
  `CategoryChip`, `CategoryTabs`, `Button`, `PostGrid`, `PostBody`,
  `AttributedQuote`, `PrevNextLink`, `RelatedPosts`, `BackLink`, `<Name>Icon`).
- Components are CSS classes in `@layer components` over component-scoped role
  tokens; variants/hovers reassign role tokens (the black↔white inversion is a
  token swap); no cva/tv/merge/clsx. Button variants carry Figma names
  (dark/light/grey); state styles hang off ARIA attributes.
- Server Components everywhere; client only for `PostGrid` (6-at-a-time reveal)
  and any animated surface. Filtering is path-based prerendered pages —
  `generateStaticParams` over categories — with tabs as plain links.
- `PostBody` is `@portabletext/react` with a components map (h2 → type-kit class,
  image → `next/image` via `composeImageProps`, quote → `AttributedQuote`); body
  rhythm via the `.prose` class.
- Card grid is intrinsic (`auto-fit` minmax); the card's cover-less variant styles
  via `:has()`; one container query distinguishes featured from grid placement.
- Icons are inline Figma-exported SVG components: `BasementIcon` (fill →
  `currentColor`), `MenuIcon` (stroke → `currentColor`), `SodaIcon` (two-tone,
  fills baked). SVGs exported under `assets/icons/`; no other icon exists.
- Exact geometry and rhythm from the layout research answer, normalized values
  (1372 container, 904 article column, 12/366 mobile) — executors transcribe, not
  measure. Mobile keeps its drawn meta-below-intro reorder on the post page.
- Per-post OG via `next/og` `ImageResponse` at build time, TTF fonts from the
  vendored set, the two hex values hand-mirrored (`ponytail:` marked); the
  `metadata` singleton's OG image covers index/category pages.

## Testing Decisions

No harness (locked). Verification is the four Figma frames side-by-side with the
rendered routes at 390 and 1920, a keyboard-only walkthrough of every flow (tabs,
load-more, prev/next, back link), reduced-motion spot check, and a
cover-less-card visual check against the seeded dataset. OG cards eyeballed via
the local opengraph-image route.

## Out of Scope

- Choreographed animation — the deferred ANIMATION spec (its own future effort);
  this slice ships only the token-swap hovers and focus states the CSS gives.
- Lighthouse/audit passes and deploy — `launch`.

## Further Notes

Gap-fill rule (locked 2026-08-04): executors transcribe from the research
answers, never measure Figma ad-hoc. When a needed value is missing from the
docs, the executor pulls it at the source via the Figma MCP
(`get_design_context`/`get_variable_defs` on the specific node), writes it into
the relevant research answer first, then transcribes from the doc — each
gap-fill lands in the doc before the component using it is written. Improvised
values and silently measured ones are both forbidden; the docs stay the single
source of truth. (Applied values also obey the 4px-snap rule in
`../01-foundation/research/layout-measurements.md` and the 12-col grid in
`research/design-system-values.md`.)

Pre-flight confirmation rule (locked 2026-08-04): before implementing an issue,
the executor re-reads the documented values it is about to build and confirms
them against the live file via the Figma MCP (`get_design_context` /
`get_variable_defs` / `get_screenshot` on the cited nodes). Only after the docs
and the file agree does implementation start — a double layer of confirmation
(doc → file → build). If anything disagrees, the executor does NOT start; it
reports the concrete findings (node, documented value, live value) to the user
and waits for a resolution to be locked into the docs first.

The icon inventory is resolved (see `research/icon-inventory.md`): exactly three
icon components — `BasementIcon`, `MenuIcon` (stroke becomes `currentColor`), and
`SodaIcon` (two-tone, fills stay baked) — no `ArrowIcon` exists; button arrows are
typed characters. The footer wordmark ships as decorative art, not an icon. Footer
internal padding is captured in the same ticket's answer.
