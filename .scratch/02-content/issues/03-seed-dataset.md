# Seed dataset

Status: done
Blocked by: 01

## Goal

`seed/production.ndjson` recreates the Figma's editorial content one-to-one and
imports cleanly.

## Content

Everything is transcribed verbatim in `../research/seed-content.md`; images sit in
`../assets/seed/`. The prescription there is binding:

- 8 posts (dates/categories/covers per its table; post 1 "Creating Daylight - The
  Devex" dated June 7, 2024, carrying the full transcribed body), 3 categories
  (Web Design, Development, Branding), 2 invented authors (the design draws
  "Author X, Author X"), 4 singletons (`blog.featured` → post 1).
- Non-featured post bodies follow the covering assignment in the research doc so
  every Portable Text feature also appears outside post 1, and the two coverless
  posts keep plain-paragraph bodies.
- Chrome singleton content per the research doc's chrome-copy section; `metadata`
  derives title/description from the hero line (no drawn SEO strings exist); its
  OG image is the exported OG frame.

## Tasks

- [ ] Write `seed/production.ndjson` + copy images alongside (`seed/images/`).
- [ ] Import: `sanity dataset import seed/production.ndjson production` (token
      from foundation issue 01).
- [ ] Verify in Studio: every post opens, featured ref set, singletons populated.

## Done when

A fresh dataset import reproduces the whole content model with no manual edits.
