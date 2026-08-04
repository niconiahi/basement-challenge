# Sanity schema + embedded Studio

Status: done
Blocked by: — (foundation spec complete)

## Goal

The full content model live in an embedded Studio at `/studio`.

## Tasks

- [x] Schema files under `src/sanity/schema/` (NAMING §8): `post.ts`,
      `category.ts`, `author.ts`, `header.ts`, `footer.ts`, `metadata.ts`,
      `blog.ts`, `index.ts`.
- [x] `post`: `title`, `slug` (from title), optional `coverImage`, `date`,
      `excerpt`, `categories[]` refs, `authors[]` refs, `body` Portable Text
      limited to: paragraphs, h2, image, bullet list, external-link annotation
      (`href`, URL-validated), and the custom `quote` object
      (`quote`/`attribution`/`role`). Nothing more (SYSTEM_DESIGN §3).
- [x] `category` (`title`, `slug`), `author` (`name` only).
- [x] Singletons `header`, `footer`, `metadata` (site title, description, OG
      image), `blog` (`heroHeading`, `listHeading`, `featured` → post ref).
      Field shapes should cover the chrome copy inventoried in
      `../research/seed-content.md` (nav links + CTA, three footer link columns,
      copyright, SoDA line).
- [x] Studio embedded at `/studio` via `next-sanity`, client-only route;
      structure pins the four singletons; `sanity.config.ts` at root.

## Comments

Implemented 2026-08-04. Notes beyond the ticket text: a shared `link` object
type (`{label, href}`) lives in `schema/index.ts` — used by header links, the
header CTA and footer columns — kept there instead of a new file to honor the
locked NAMING §8 roster. The body keeps a `strong` decorator, sanctioned by the
locked research answer (semibold lead paragraphs are "builder's call").
Singletons are defended three ways: pinned structure entries, filtered creation
templates, and a `document.actions` filter dropping duplicate/delete/unpublish.
`sanity.cli.ts` was added at the root (not in NAMING §8) — the CLI needs it for
`sanity schema validate` now and typegen/dataset-import in issues 02/03; NAMING
should record it when next revisited. The studio route is split: a thin server
`page.tsx` (`force-static`, metadata/viewport re-exports) plus a `"use client"`
`studio.tsx` owning the `sanity.config.ts` import, because sanity's `swr`
dependency has no default export under the react-server condition and crashes
the RSC graph. Verified: tsc clean, biome clean, `sanity schema validate`
0 errors/0 warnings, `/studio` serves 200 in dev, `next build` prerenders it
statically. One open review observation (plausible, unverified): Tailwind v4
preflight cascades into the Studio DOM under the root layout; needs a visual
browser check when the pages slice brings real chrome.

## Done when

`/studio` opens, every type is editable, singletons are pinned single documents.
