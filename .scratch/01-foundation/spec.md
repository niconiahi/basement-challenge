# Spec: foundation

Status: open
Labels: ready-for-agent
Blocked by: —
Locked inputs: `docs/SYSTEM_DESIGN.md`, `docs/IMPLEMENTATION_DECISIONS.md`, `docs/NAMING.md`,
research answers in `research/` beside this spec.

## Problem Statement

The repo is an untouched `create-next-app` scaffold. Nothing about it matches the
locked decisions — no `src/` layout, no Tailwind v4 token system, no type-kit, no
Sanity project to point at. Every later slice of work needs this ground to stand on.

## Solution

A styled empty shell: the Sanity project exists, the repo has the locked shape and
tooling, and the full design language (color primitives, fluid space scale, type-kit
utilities) is installed and demonstrable on a bare page — before any real component
or page is built.

## User Stories

1. As the developer, I want the Sanity project, dataset, tokens, and webhook secret provisioned, so that every later slice has a real backend to build against.
2. As the developer, I want the repo reset to the locked `src/` layout with pnpm and Biome, so that all code lands in its final home with lint/format from day one.
3. As the developer, I want Tailwind v4 wired CSS-first behind a single `app.css` entry, so that the stylesheet pipeline and layer order are deterministic from the start.
4. As the developer, I want the six color primitives and fluid type/space scales declared as `@theme` variables, so that every component reads tokens instead of raw values.
5. As the developer, I want the type-kit installed as one `text-<role>` utility per Figma type style, so that pages compose typography without restating sizes.
6. As a visitor using browser zoom, I want fluid type built with rem-in-the-slope clamp(), so that text still scales under zoom (WCAG 1.4.4).
7. As the developer, I want Geist and Geist Mono vendored via `next/font/local` (woff2 + TTF), so that the site and the future OG renderer share one canonical font source.
8. As the developer, I want `next.config.ts` carrying the `/` → `/blog` permanent redirect, Sanity CDN remotePatterns, and AVIF/WebP, so that routing and images behave correctly from the first deploy.
9. As a reviewer, I want the scaffold's demo page and boilerplate gone, so that nothing ships that the design didn't ask for.

## Implementation Decisions

All pre-made in the locked docs; this spec only collects the ones this slice executes:

- Sanity provisioning is manual (HITL): create project + dataset, record
  `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`,
  `SANITY_WEBHOOK_SECRET` in `.env.local` (names locked in NAMING §9).
- Repo layout `src/` (app, components, sanity, styles, assets); pnpm; Biome for
  lint + format; kebab-case singular file naming.
- Tailwind v4 CSS-first: no `tailwind.config.ts`; `@theme` tokens are the single
  token source; split stylesheets (`theme`, `typography`, per-component) behind the
  single entry.
- Color primitives (exact, from the type-kit research answer): black `#000000`,
  white `#E6E6E6` (never `#FFFFFF`), grey-dark `#2E2E2E`, grey `#666666`,
  grey-light `#C4C4C4`, accent `#FF4D00`.
- Type-kit roster (exact, same answer): ten `text-<role>` utilities — display,
  heading, lede, body fluid via Utopia clamp() between the 390/1920 frame values;
  title, body-strong, ui, ui-strong, mono-label (uppercase, Geist Mono **Medium**),
  label static. `ss01`/`ss03` font features on all proportional styles.
- Fluid space scale (exact, from the layout research answer): gutter 12→274,
  content width 366→1372, grid gap 12→32, card padding 16→24, plus the six-step
  vertical rhythm pairs recommended there.
- `lg` (64rem) is the sole structural breakpoint; everything else is fluid or
  intrinsic.

## Testing Decisions

No test harness (locked). Verification is behavioral: a throwaway demo route
renders every type-kit utility and color token; check fluid scaling by resizing
390→1920, zoom behavior at 200%, and that `pnpm build` passes with Biome clean.
Delete the demo route when the pages spec starts.

## Out of Scope

- Any Sanity schema, query, or component — later specs.
- Webhook wiring beyond generating the secret.

## Further Notes

Footer-height token exists (334→550) but footer *internal* padding is still owed by
the reopened icon-inventory research; it affects the `pages` spec, not this one.
