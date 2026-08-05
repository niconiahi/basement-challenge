# Chrome components

Status: done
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

- [x] Icons as inline SVG components in `src/components`: `BasementIcon`
      (fill → `currentColor`), `MenuIcon` (**stroke** → `currentColor`),
      `SodaIcon` (two-tone, fills stay baked). Footer's giant wordmark ships as
      decorative art (`footer-wordmark.svg`), not an icon component.
- [x] `Header` (server component) + `.header` class: logo, links (active link in
      accent via `aria-current`), CONTACT US button; mobile shows `MenuIcon`.
- [x] `Footer` + `.footer` class: three link columns, giant wordmark art,
      copyright line, SoDA badge; padding per the research values.
- [x] Both fed by `CHROME_QUERY` data through the layout, fully
      keyboard-navigable with visible focus.

## Comments

Implemented 2026-08-04. Pre-flight confirmed docs against the live file (nav
6:12754/155:4348, footer 19:874/158:4642) — no disagreements; the mobile
footer type scale and top-rule color were gap-filled into
design-system-values.md before building. The mobile hamburger opens the nav
links + CTA as a native popover (no JS; the design draws no open state — the
panel is the minimal undrawn surface that keeps mobile navigable). The header
CTA inlines Main Button Dark, ponytail-marked for absorption by issue 02's
`.button.dark`. Demo page moved under `(site)` so the shell has a mountable
route until issues 03/04 land; verified at 390/1920 against the frames.

## Done when

Both routes-to-be can mount a shell that matches the Figma nav/footer at 390 and
1920.
