# basement blog challenge

A blog built with Next.js, Tailwind CSS v4 (CSS-first), and Sanity.

## Getting started

```bash
pnpm install
pnpm dev
```

Requires a `.env.local` with `NEXT_PUBLIC_SANITY_PROJECT_ID`,
`NEXT_PUBLIC_SANITY_DATASET`, and `SANITY_WEBHOOK_SECRET`.

## Layout

Source lives under `src/` (`app`, `components`, `sanity`, `styles`, `assets`);
config files sit alone at the repo root. Lint and format with `pnpm lint` /
`pnpm format` (Biome). Design docs are under `docs/`.
