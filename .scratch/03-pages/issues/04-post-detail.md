# Post detail

Status: open
Blocked by: 01, 02

## Goal

`/post/[slug]` complete: the full reading experience plus onward navigation.

## Values

Rhythm: `../../01-foundation/research/layout-measurements.md` (article column
366→904, prose block gap 48→80, hero aspect ~2.9:1; mobile meta sits BELOW the
intro — deliberate reorder, keep it). Body content shape:
`../../02-content/research/seed-content.md`.

## Tasks

- [ ] Page: one `POST_QUERY` fetch (tagged `post:${_id}`/`chrome`),
      `generateStaticParams` over `SLUGS_QUERY`; `BackLink` (`← GO BACK`, typed
      arrow character), title, meta row (date · authors + chips), excerpt as
      lede, hero image (`priority`).
- [ ] `PostBody`: `@portabletext/react` components map — h2 → type-kit class,
      image → `next/image` via `composeImageProps`, link → external anchor
      (`rel="noopener"`), bullet list, `quote` object → `AttributedQuote`
      (`.quote` class: quote, attribution, role). Body rhythm via `.prose`;
      `text-wrap: pretty`.
- [ ] `PrevNextLink` — computed by `date` (oldest no prev, newest no next),
      typed arrow characters.
- [ ] `RelatedPosts` — the 3 computed posts as `PostCard`s inside the normal
      content container (the Figma's off-grid drawing is normalized —
      layout-measurements research).
- [ ] Heading order semantic (h1 title, h2 body/related headings); everything
      keyboard-reachable.

## Done when

The seeded featured post reproduces the Figma detail frames at 390/1920; every
PT feature renders; prev/next and related navigate correctly.
