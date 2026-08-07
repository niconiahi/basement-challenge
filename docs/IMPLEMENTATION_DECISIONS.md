# IMPLEMENTATION_DECISIONS — basement blog challenge

**Status: LOCKED** (2026-08-04). Companion to `SYSTEM_DESIGN.md`: that doc locks the
high-level architecture; this one locks the low-level implementation decisions beneath
it — styling, design system mechanics, tooling, library wiring. Grilled and locked
one-by-one in a single session. Changes require revisiting the decision log below.

Design file: see `FIGMA.md`. Research inputs: `research/device_sizes_and_fluid_first.md`,
`research/responsive_paradigms.md`, `research/basement_image_pipeline.md`.

## 1. Styling foundation

- **Tailwind v4, CSS-first.** Tokens declared in `@theme`; no `tailwind.config.ts`.
  Theme tokens are native CSS variables — the single token source, readable by plain
  CSS, GSAP, and any canvas work alike.
- **Tiered design tokens** (primitive → component role):
  - Primitives in `@theme`: `--color-black`, `--color-white`, `--color-grey-*`,
    `--color-accent`, type/space scales.
  - Component-scoped role tokens (`--button-background`, `--button-foreground`,
    `--card-border`…) defined on each component class, aliased to primitives.
  - Variants, states, and hovers work by **reassigning role tokens**, never raw
    values — the house inversion hover (black↔white) is a two-line token swap.

## 2. Design system mechanics

- **Components are CSS classes**, not class-string machinery. Every design-system
  component (button, card, chip, nav, footer…) gets a semantic class in
  `@layer components` (`.button`, `.button.secondary`), written in plain nested CSS
  over the theme variables. Markup reads `<button class="button secondary">`.
  - Tailwind utilities stay **atomic**: layout, spacing, one-off nudges — and win
    over component classes by layer order when composed (`class="button mt-4"`).
  - **No cva, no tailwind-variants, no tailwind-merge, no clsx.** A deliberate
    departure from basement's own `cn` soup (verified in their `website-2k25`).
- **Type-kit as `@utility` classes** — one utility per Figma type style
  (`text-semibold-xl`, `text-regular-sm`, `text-mono-md`…), bundling
  size/leading/tracking/transform. Atomic and composable with responsive/hover
  variants; element choice stays free for a11y-correct heading levels.
  Two layers, each doing what it's shaped for: single-purpose type styles are
  utilities; multi-property component identities are component classes.
- **Two token layers, no mixing: primitive → component token → use.** The palette is
  five primitives (`--color-black/white/grey/grey-dark/grey-light/accent`); a global
  semantic layer (`--color-surface`, `--color-text`…) would be indirection pointing one
  place, so there isn't one. Instead **every** component declares its own role tokens on
  its root and reads only those — never a primitive inline. `.button` →
  `--button-background/-foreground/-highlight`; `.post-card` → `--card-background/-date/
  -title/-summary`; `.footer` → `--footer-background/-foreground/-border/-heading/-muted`;
  likewise `.header`, `.tabs`, `.blog-hero`, `.post`, `.chip`. One rule, repeated
  everywhere: a primitive appears **only** on the right-hand side of a `--<component>-*`
  declaration; every consuming rule (`color`, `background`, `border`) reads the component
  token. This makes dark colorways a token swap (`.post` reassigns `--chip-background`;
  the featured card reassigns `--card-*`) and keeps the pattern uniform so there's nothing
  to remember per-file. Type follows the same shape — role utilities wrap the
  `--fluid-text-*` primitives; markup means the role, not the size.
  - Exceptions, both narrow: gradient/shadow *effects* keep raw literals (Button's
    highlight, the blog-hero glow, the header pill gradient) — they're effects, not color
    roles; and `.chip` reads `var(--chip-background, var(--color-white))` with an inline
    fallback rather than a root default, because a root default would shadow the value
    ancestors inherit down to reassign it.
- **Stylesheet organization: split files, one entry.** `src/styles/app.css` does
  `@import "tailwindcss"` then imports `theme.css`, `typography.css`, and
  `components/*.css` (one file per design-system component). One entry keeps
  Tailwind's pipeline and layer ordering deterministic; the stylesheet *is* the
  design system now, so it gets the same structural care as the components dir.

## 3. Responsive strategy

Grounded in `research/device_sizes_and_fluid_first.md` and
`research/responsive_paradigms.md` (StatCounter mid-2026: mobile lives at 360–430px,
desktop at 1280–1920, tablets are 1.5% of traffic; 640px is a dead zone for a
two-layout design).

- **`desktop` (64rem) is the sole structural breakpoint.** *Overturned 2026-08-06
  (body-grid):* no longer Tailwind's default screens — the default `sm`/`md`/`lg`/`xl`
  scale is cleared (`--breakpoint-*: initial`) and one named token
  `--breakpoint-desktop: 64rem` carries it; every width-conditional rule is `@variant
  desktop`. Layout topology still flips once — portrait tablets get the mobile layout,
  landscape ones desktop.
- **Utopia-style fluid type/space** interpolating between the two Figma frames
  (they are literally Utopia's min/max inputs), installed as `@theme` variables as
  `clamp()` with **rem in the slope** (the WCAG 1.4.4-safe form — pure-viewport type
  freezes under browser zoom, per Roselli).
- **Intrinsic card grid** (blog index only): `grid-cols-[repeat(auto-fit,minmax(…,1fr))]`
  — column count is an output, not a breakpoint decision. *Overturned 2026-08-06
  (body-grid):* this is now a **route-scoped** style on the blog index alone; the post
  page and the site chrome no longer carry per-section grids — they ride the single body
  grid (below).
- **One container query** on the post card (it lives in differently-sized
  containers: featured full-width vs grid cell). Tailwind v4 `@container` in core.
- `text-wrap: balance` on headings, `pretty` on prose. `:has()` styles the
  cover-less card variant (`.post-card:not(:has(.cover))`).
- Ruled showing-off for this site: container-query-first everywhere, cqi type,
  CSS scroll-driven animations (GSAP owns that), masonry (spec churn —
  `display: grid-lanes` not shippable).

### The body grid — overturns the per-section/intrinsic page layout (2026-08-06)

*Locked inputs: `.scratch/done/06-body-grid/spec.md`.* The page's 12-column layout used to be
re-declared per section (post content wrapper, footer columns, subgrid rows), each
repeating its own `max-width` + `margin-inline: auto` + gutter incantation. That approach
is **overturned**. The grid is now declared **exactly once, on `<body>`**
(`src/app/(site)/site.css`), and every element positions itself on those shared tracks:

- Mobile is a single full-width column with the edge inset (`--spacing-inset`). The sole
  `@variant desktop` block swaps in the twelve tracks (`--grid-template-columns-content`),
  the width cap (`--container-content`), the inter-column gap (`--gap-content`), and
  centering, and zeroes the inset — inset and cap never coexist.
- Two grid lines are named, `start` and `end`, bracketing both templates; `main` and the
  column-splitting sections (introduction, related) re-enter via `subgrid` rather than
  redefining tracks, so `grid-column: start / end` means full width at either width.
  Interior placements are numeric spans and desktop-only; below the breakpoint the page
  stacks. The article measure is a `3 / 11` span now, not a fixed-width token.
- The grid is unconditional by route (never `:has()`-guarded). Studio is unaffected
  because `site.css` code-splits to `(site)` routes and never loads on `/studio`. Page
  styles are route-scoped (blog / post), kept in the components layer so utilities still
  win; only shared styles stay global.
- **Accepted consequences:** above the cap, full-bleed chrome (the footer's grey top rule,
  the blog-hero glow) is capped to the content width rather than reaching the viewport
  edges; below the cap (the ~1024–1372 laptop band) content goes edge-to-edge instead of
  keeping today's gutter. Both are intended, not regressions.
- Token names are unified into one `-content` family (see NAMING §10). The redundant post
  content-wrapper element is gone and the post markup carries a single `<header>` landmark.

Clamp removal is **out of scope** (see `spec.md`); the fluid-sizing doc
(`DYNAMIC_SIZE_UNIT.md`) stays until clamp is actually removed.

## 4. Libraries and wiring

- **GSAP + `@gsap/react` (`useGSAP`)** — official binding, scoped selectors,
  auto-cleanup, StrictMode-safe. Choreography itself deferred to the ANIMATION spec
  (per SYSTEM_DESIGN); `@bsmnt/scrollytelling` may still be judged there for a
  specific scroll-scrubbed section, but the integration layer is `useGSAP`.
- **`@portabletext/react`** with a custom components map: h2 → type-kit class,
  image → `next/image`, the attributed quote → its component. No hand-rolled
  renderer.
- **Images: basement's own pattern** (verified in `website-2k25` source and live on
  scale.com — `research/basement_image_pipeline.md`): bare `next/image` with the
  **default Vercel optimizer** over `cdn.sanity.io` (`remotePatterns` + AVIF/WebP in
  `next.config.ts`, **no custom loader**). GROQ `imageFragment` projects
  `asset->{url, metadata{dimensions, lqip}}`; a small helper flattens it to
  `{src, width, height, blurDataURL}`; `lqip` becomes `placeholder="blur"`;
  `priority` on above-the-fold images; originals capped with `?w=2400&fit=max&auto=format`.
  (`@sanity/image-url` sits unused in basement's repo; `sanity-image` absent —
  Sanity's official template differs here, basement practice wins.)
- **Per-post OG cards generated at build**: `app/post/[slug]/opengraph-image.tsx`
  with `next/og` `ImageResponse` (title, date, categories in the site's typographic
  language). Participates in the same static generation + revalidation as the page.
  Satori renders in a vacuum (no stylesheet, no CSS variables), so the card
  hand-mirrors the two hex values it needs — marked `ponytail:` — rather than
  inverting the CSS-is-source-of-truth decision with a shared tokens module.
  The `metadata` singleton's OG image covers index/category pages.
- **Fonts: vendored, `next/font/local`.** Geist + Geist Mono files live in
  `src/assets/fonts/` — woff2 for the site, TTF for satori — one canonical
  directory, both consumers, zero font dependencies. (The `geist` package ships
  woff2 only, which satori can't eat; Google Fonts inherits their subsetting.)
- **Icons: inline Figma-exported SVG components** with `currentColor` fill, so the
  component classes' role tokens color them for free. A handful of glyphs; no icon
  library, no sprite plumbing.

## 5. Tooling

- **pnpm** — strict node_modules, first-class on Vercel.
- **Biome** — one tool for lint + format. Prettier's Tailwind class-sorting plugin
  loses its value here anyway: with CSS component classes, long utility strings are
  exactly what this codebase won't have.
- **Repo layout: `src/`** — `src/app`, `src/components`, `src/sanity`,
  `src/styles`, `src/assets`; config files alone at root. Matches Sanity's official
  Next.js template shape for the embedded Studio.
- **No test harness.** TypeScript + Sanity TypeGen + Biome + hand-run Lighthouse
  and keyboard-only audits. A content site with almost no logic; types all the way
  down.

## Decision log

| # | Decision | Choice |
|---|----------|--------|
| 1 | Tailwind | v4 CSS-first; `@theme` tokens as single token source |
| 2 | Type-kit | `@utility` classes named after Figma type styles |
| 3 | Component variants | CSS component classes in `@layer components`; modifier classes; no cva/tv/merge/clsx |
| 4 | Package manager | pnpm |
| 5 | Repo layout | `src/` — app, components, sanity, styles, assets |
| 6 | GSAP wiring | `gsap` + `@gsap/react` (`useGSAP`); scrollytelling only if animation spec earns it |
| 7 | Portable Text | `@portabletext/react` + custom components map |
| 8 | Lint/format | Biome |
| 9 | Responsive | sole `desktop` (64rem) breakpoint (default scale cleared); Utopia fluid type/space; intrinsic grid (blog-index route-scoped); one container query; `text-balance`/`pretty`; `:has()` cover-less card — *layout half overturned by #17* |
| 10 | Icons | inline Figma-exported SVG components, `currentColor` |
| 11 | CSS files | split stylesheets behind single `app.css` entry |
| 12 | Color tokens | tiered: primitives in `@theme` → component role tokens; variants reassign role tokens |
| 13 | Images | bare `next/image`, default optimizer over Sanity CDN, `imageFragment` + LQIP blur (basement's pattern) |
| 14 | Testing | none — types, TypeGen, Biome, manual audits |
| 15 | Social images | build-time `next/og` card per post; singleton OG for index |
| 16 | Fonts | vendored Geist/Geist Mono, `next/font/local`; TTF doubles for satori |
| 17 | Layout: body grid (2026-08-06) | one 12-col grid on `<body>`, subgrid relays tracks; per-section/intrinsic page layout overturned (supersedes the layout half of #9); `-content` token family + sole `--breakpoint-desktop`; route-scoped page styles; accepted sub-cap edge-to-edge + capped full-bleed chrome; clamp removal deferred |
