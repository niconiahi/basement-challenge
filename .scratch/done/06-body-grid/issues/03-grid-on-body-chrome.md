# 03 — One grid on the body + chrome rides it

**What to build:** The 12-column grid is declared exactly once — on the document body —
and the header and footer place themselves directly on those shared tracks instead of
each re-deriving its own cap, centering, and gutter. This is the single source of truth
for page layout; the post page rides it in the next ticket.

- The body becomes the grid: mobile is a single column with the edge inset; the sole
  `@variant desktop` block swaps in the twelve tracks, the width cap, the inter-column
  gap, centering, and zeroes the inset (inset and cap never coexist). The grid is
  unconditional by route — never `:has()`-guarded — and the Studio route is unaffected
  because the site stylesheet is code-split and never loads there.
- Header and footer drop their repeated `max-width` + `margin-inline: auto` +
  gutter-padding incantations and place on the body tracks: both span `start / end`,
  and the footer's columns re-enter the grid via subgrid (its 2-track column spans
  survive). The `start`/`end` names mean "full width" at either width.
- Accepted consequence (per spec, confirmed): with the cap on the body, full-bleed
  chrome — the footer's grey top rule and the blog hero glow — is capped to the
  content width on viewports wider than the cap rather than reaching the viewport
  edges. No bleed-escape is added; this is the documented sub-cap behaviour, not a
  regression to fix.
- The post page still self-manages via its inner wrapper at this point; it is migrated
  in ticket 04.

**Blocked by:** 01 — Token family + the `desktop` breakpoint.

**Status:** done

- [x] The 12-column grid is declared once, on `body`; no other element re-declares the full track set except via subgrid
- [x] Mobile: single column with the edge inset. Desktop: twelve tracks, cap, gap, centered, inset zeroed
- [x] Header and footer span `start / end` with no self-cap / auto-margin / gutter incantation; footer columns use subgrid and keep their placements
- [x] Studio route unaffected (site stylesheet never loads there)
- [x] All routes render identically to before, except the accepted full-bleed-chrome delta above the cap
- [x] TypeScript, Sanity TypeGen, and Biome pass

## Comments

Implemented. The body grid lives in a new `(site)`-scoped `src/app/(site)/site.css`
(imported by `(site)/layout.tsx`, not `app.css`) so it code-splits to site routes
and never loads on `/studio` — verified: `/blog` and `/post/*` link the grid CSS
chunk, `/studio` has zero occurrences. Header drops its `width`/`max-width`/
`margin-inline` for `grid-column: start / end`; footer switches from a flex column
to `display: grid; grid-template-columns: subgrid; align-content: space-between`,
its columns re-enter via subgrid (2-track spans at 1/3/5 preserved, gap inherited).
The now-duplicate `padding-inline: var(--spacing-inset)` was stripped from `.post`
and the two blog sections (else double-inset per the locked build checklist).
Verified visually at 1440 (capped/centered), 1200 (accepted edge-to-edge sub-cap),
and 390 (single-column stack). TS, TypeGen, Biome, and the vitest suite all pass.
