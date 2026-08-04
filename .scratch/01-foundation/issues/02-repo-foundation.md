# Repo foundation

Status: done
Blocked by: 01

## Goal

The scaffold reset to the locked shape: `src/` layout, Biome, Tailwind v4 entry,
vendored fonts, correct `next.config.ts`. No visual output yet beyond a blank page.

## Tasks

- [x] Move to `src/` layout: `src/app`, `src/components`, `src/sanity`,
      `src/styles`, `src/assets`; config files alone at root (tsconfig paths
      updated). Delete create-next-app boilerplate (demo page content, default
      styles, unused public assets).
- [x] Remove any ESLint/Prettier remnants; install and configure **Biome** for
      lint + format; wire `pnpm lint` / `pnpm format` scripts.
- [x] Tailwind v4 CSS-first: `src/styles/app.css` doing `@import "tailwindcss"`
      then importing `theme.css`, `typography.css`, `components/*.css` (empty
      stubs for now). No `tailwind.config.ts`.
- [x] Vendor Geist + Geist Mono into `src/assets/fonts/` — woff2 (site) **and**
      TTF (for satori later); wire via `next/font/local` with CSS variables.
      Weights needed: Geist 400/500/600, Geist Mono 500 (see
      `../research/typekit-colors.md` — the "Regular" mono style is really 500).
- [x] `next.config.ts`: permanent redirect `/` → `/blog`; `images.remotePatterns`
      for `cdn.sanity.io`; `formats: ['image/avif', 'image/webp']`.

## Done when

`pnpm build` passes clean, Biome reports nothing, `/` 308-redirects to `/blog`
(which can 404 for now).

## Comments

- 2026-08-04 (agent): all done-when criteria verified (build clean, biome clean,
  `/` answers 308 → `/blog`). Fonts vendored from vercel/geist-font v1.7.2
  (Geist 400/500/600 + Geist Mono 500, woff2 + TTF). Review fixes applied on
  top: stock favicon and boilerplate README deleted, empty layout dirs dropped
  (created lazily by first file), Biome switched to `vcs.useIgnoreFile` with a
  single `.scratch` exclusion, and `theme.css` stub now names the
  `@theme inline` font bridge issue 03 must re-establish so the loaded fonts
  actually apply.
