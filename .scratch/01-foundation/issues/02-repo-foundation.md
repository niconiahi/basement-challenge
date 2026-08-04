# Repo foundation

Status: open
Blocked by: 01

## Goal

The scaffold reset to the locked shape: `src/` layout, Biome, Tailwind v4 entry,
vendored fonts, correct `next.config.ts`. No visual output yet beyond a blank page.

## Tasks

- [ ] Move to `src/` layout: `src/app`, `src/components`, `src/sanity`,
      `src/styles`, `src/assets`; config files alone at root (tsconfig paths
      updated). Delete create-next-app boilerplate (demo page content, default
      styles, unused public assets).
- [ ] Remove any ESLint/Prettier remnants; install and configure **Biome** for
      lint + format; wire `pnpm lint` / `pnpm format` scripts.
- [ ] Tailwind v4 CSS-first: `src/styles/app.css` doing `@import "tailwindcss"`
      then importing `theme.css`, `typography.css`, `components/*.css` (empty
      stubs for now). No `tailwind.config.ts`.
- [ ] Vendor Geist + Geist Mono into `src/assets/fonts/` — woff2 (site) **and**
      TTF (for satori later); wire via `next/font/local` with CSS variables.
      Weights needed: Geist 400/500/600, Geist Mono 500 (see
      `../research/typekit-colors.md` — the "Regular" mono style is really 500).
- [ ] `next.config.ts`: permanent redirect `/` → `/blog`; `images.remotePatterns`
      for `cdn.sanity.io`; `formats: ['image/avif', 'image/webp']`.

## Done when

`pnpm build` passes clean, Biome reports nothing, `/` 308-redirects to `/blog`
(which can 404 for now).
