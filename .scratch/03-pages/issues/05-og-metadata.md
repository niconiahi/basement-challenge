# OG + metadata

Status: done
Blocked by: 03, 04

## Goal

Every page carries correct metadata; every post shares with a designed card.

## Tasks

- [x] `generateMetadata` on all routes from the `metadata` singleton + post data
      (title, description, canonical).
- [x] Per-post OG: `app/post/[slug]/opengraph-image.tsx` with `next/og`
      `ImageResponse` — title, date, categories in the site's typographic
      language; TTF fonts from `src/assets/fonts/`; the two hex values
      (`#000000` background, `#E6E6E6` foreground) hand-mirrored with a
      `ponytail:` comment (satori can't read CSS variables). Participates in the
      same static generation + revalidation as the page.
- [x] Index/category pages use the `metadata` singleton's OG image (the exported
      1200×630 OG frame is seeded there by the content spec).
- [x] Delete the `/demo` route from the foundation spec if still present.

## Done when

Link-preview debuggers show the designed card for a post URL and the singleton
image for `/blog`; metadata is CMS-editable.
