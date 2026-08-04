# Chrome components

Status: open
Blocked by: — (content spec complete)

## Goal

`Header` and `Footer` rendering the `chrome` singletons, plus the three icon
components — the shell every page shares.

## Values

Icon set and footer internal padding: `../research/icon-inventory.md` (SVGs in
`../assets/icons/`). Outer geometry: `../../01-foundation/research/layout-measurements.md`
(nav 366×40 → 1372×50, offsets 12→23; footer 334 → 550 tall; desktop nav pill:
rounded-10, gradient fill, pl-16/pr-7.5/py-8, links px-16 py-8 gap-8, CTA h-36
px-32 rounded-8 mono). Copy shape: chrome section of
`../../02-content/research/seed-content.md`.

## Tasks

- [ ] Icons as inline SVG components in `src/components`: `BasementIcon`
      (fill → `currentColor`), `MenuIcon` (**stroke** → `currentColor`),
      `SodaIcon` (two-tone, fills stay baked). Footer's giant wordmark ships as
      decorative art (`footer-wordmark.svg`), not an icon component.
- [ ] `Header` (server component) + `.header` class: logo, links (active link in
      accent via `aria-current`), CONTACT US button; mobile shows `MenuIcon`.
- [ ] `Footer` + `.footer` class: three link columns, giant wordmark art,
      copyright line, SoDA badge; padding per the research values.
- [ ] Both fed by `CHROME_QUERY` data through the layout, fully
      keyboard-navigable with visible focus.

## Done when

Both routes-to-be can mount a shell that matches the Figma nav/footer at 390 and
1920.
