# Sanity schema + embedded Studio

Status: open
Blocked by: — (foundation spec complete)

## Goal

The full content model live in an embedded Studio at `/studio`.

## Tasks

- [ ] Schema files under `src/sanity/schema/` (NAMING §8): `post.ts`,
      `category.ts`, `author.ts`, `header.ts`, `footer.ts`, `metadata.ts`,
      `blog.ts`, `index.ts`.
- [ ] `post`: `title`, `slug` (from title), optional `coverImage`, `date`,
      `excerpt`, `categories[]` refs, `authors[]` refs, `body` Portable Text
      limited to: paragraphs, h2, image, bullet list, external-link annotation
      (`href`, URL-validated), and the custom `quote` object
      (`quote`/`attribution`/`role`). Nothing more (SYSTEM_DESIGN §3).
- [ ] `category` (`title`, `slug`), `author` (`name` only).
- [ ] Singletons `header`, `footer`, `metadata` (site title, description, OG
      image), `blog` (`heroHeading`, `listHeading`, `featured` → post ref).
      Field shapes should cover the chrome copy inventoried in
      `../research/seed-content.md` (nav links + CTA, three footer link columns,
      copyright, SoDA line).
- [ ] Studio embedded at `/studio` via `next-sanity`, client-only route;
      structure pins the four singletons; `sanity.config.ts` at root.

## Done when

`/studio` opens, every type is editable, singletons are pinned single documents.
