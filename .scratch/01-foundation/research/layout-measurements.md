# Layout measurements

Type: research
Status: resolved

## Question

From the Figma file (`docs/FIGMA.md`), read the four page frames (blog + post,
desktop + mobile): frame widths, page gutters/margins, max content width, grid
column count and gaps, card padding, vertical rhythm between sections, header and
footer heights/padding. These become the space-scale min/max inputs for the fluid
`@theme` variables and the layout utilities in build issues 03 and 07–10. The brief
says measurements are not standardized — capture what's drawn, note inconsistencies,
and recommend the normalized value where frames disagree.

## Answer

Captured 2026-08-04 via the Figma MCP (`get_metadata` full-page dumps of all four
frames plus `get_design_context` on the Desktop Nav Bar component). One gap: the
Figma Starter-plan MCP rate limit tripped before the footer components' *internal*
padding could be read — footer outer heights are captured below, but footer inner
padding must be eyeballed from a screenshot or re-queried when the limit resets.

The four page frames on canvas `0:1` ("🤖 Challenge"):

| Frame | Node | Size |
|---|---|---|
| Desktop Blog (index) | `19:993` | 1920 × 3243 |
| Blog Post (desktop) | `9:703` | 1920 × 3743 |
| Mobile Blog (index) | `155:4213` | 390 × 3038 |
| Mobile Blog Post | `158:4873` | 390 × 3570 |

### Core layout geometry (the fluid min/max inputs)

Per IMPLEMENTATION_DECISIONS §3, mobile (390) values are the clamp() min, desktop
(1920) the max:

| Token | Mobile 390 | Desktop 1920 |
|---|---|---|
| Page gutter | 12 | 274 |
| Max content width | 366 | 1372 |
| Article/prose column | 366 | 904 |
| Grid columns | 1 | 3 × 436 |
| Grid gap (col & row) | 12 | 32 |
| Card padding | 16 | 24 |
| Nav bar height | 40 | 50 |
| Nav bar top offset | 12 | 23 |
| Footer height | 334 | 550 |
| Card cover image height | 110 | 137 |
| Filter chip row gap | 24 | 40 |
| Prose block gap | 48 | 80 |
| Prose heading→para gap | 16 | 24 |

The desktop grid is exact: 3 × 436 + 2 × 32 = 1372, and 274 + 1372 + 274 = 1920.
The desktop article column is likewise grid-derived: 904 = 2 × 436 + 32, centered
(508 each side). Card anatomy is consistent within each frame: content inset by the
card padding on all four sides, cover image full content-width, Secondary Button
pinned at the padding distance from the bottom-left.

### Vertical rhythm (as drawn, not standardized)

Desktop index: nav bottom (73) → hero heading ≈ 98; hero heading (204 tall) →
featured card ≈ 296 below heading top; dark section starts at y = 1350.5; section
heading sits 58 below the section edge; heading → filter row ≈ 192; filter row →
first card row = 55; card row gap = 32; grid → load-more button ≈ 96; button →
footer ≈ 68. Desktop post: nav → GO BACK block = 108; GO BACK rule → title = 60;
title block → hero image ≈ 181 (meta row overlaps, right-aligned at y = 641); hero
→ article ≈ 144; article → Related Posts ≈ 190; related grid → footer = 108.

Mobile index: nav bottom (52) → hero heading = 11; heading → featured ≈ 100; dark
section starts y = 768 with its heading only ≈ 13 below the edge (desktop uses 58);
heading → filters ≈ 155; filters → card list ≈ 31; card gap 12; list → load-more =
40; button → footer ≈ 41. Mobile post: nav → GO BACK ≈ 44; rule at y ≈ 124; title
→ intro ≈ 101; intro → meta = 48 (meta sits BELOW the intro on mobile but ABOVE
the title area on desktop — deliberate reorder, keep it); meta → hero ≈ 24; hero →
article ≈ 40; prose blocks step by 48; article → Related heading = 80; heading →
cards = 12; cards gap 12; → footer ≈ 30.

### Header / footer

Desktop nav (instance 1372 × 50, y = 23): rounded-10 pill, horizontal gradient
fill, padding-left 16 / padding-right 7.5 / padding-y 8; link items are px-16 py-8
with gap 8; the Contact CTA is h-36, px-32, rounded-8, Geist Mono 14. Mobile nav:
366 × 40 at (12, 12), component matches instance exactly. Footers: desktop
1920 × 550 full-bleed; mobile 390 × 334 full-bleed (internal padding not captured —
see rate-limit note above).

### Inconsistencies found (and recommended normalizations)

The brief is right that nothing is standardized; these are the actual drawn
disagreements. The Desktop Nav Bar master component is 1340 × 52 while every placed
instance is 1372 × 50 — trust the instances: nav width = content width 1372, height
50. Desktop content width wobbles between 1372 (nav, grids, hero image), 1371 (the
GO BACK block on the post page), and the featured card drawn at x = 509 / 902 wide
versus the article column's x = 508 / 904 — normalize all to the 1372 container and
the 904 half-grid column. The desktop Related Posts grid is drawn at x = 507.75 and
1372 wide, overflowing the right content edge to x ≈ 1880 while the "Related Posts"
heading sits at x = 274 — this is off-grid as drawn; normalize to heading in
column 1 and the three cards inside the normal 274/1372 container (matching the
mobile post, where related cards stack full-width under the heading). Mobile gutter
is 12 nearly everywhere but the filter row sits at x = 18, and the post's article
body and Related heading at x = 13 / 365 wide — normalize all to 12/366. The dark
section heading offset disagrees (58 desktop vs ~13 mobile) — treat as a fluid
value, min 16 → max 56. The desktop dark-section rectangle (ends y = 2700.5)
overlaps the footer (starts y = 2693) by 7.5px — an artboard artifact, ignore. The
mobile post hero image is drawn only 366 × 126 versus desktop's 1372 × 472 —
almost certainly a collapsed placeholder; derive mobile hero height from the
desktop aspect ratio (1372:472 ≈ 2.9:1 → ~126 is exactly 366/2.9, so it is
actually consistent — keep aspect-ratio ~2.9:1 and let height follow width).
Vertical section gaps cluster loosely around {12, 24, 32, 40/48, 55/60, 80,
96–108, 144, 190} desktop and {12, 24, 31, 40–48, 80, 100} mobile — rather than
reproducing each oddball, snap them onto the fluid space scale with min→max pairs
of roughly 12→32 (grid), 24→32 (small), 40→56 (medium), 48→80 (prose/section),
80→108 (large), 100→192 (extra-large between page sections).

### Locked normalization: 4px snap (2026-08-04)

Near-miss drawn values snap to the nearest multiple of 4 when transcribed: 55→56,
23→24, 7.5→8, 13→12, 31→32, 41→40, 137→136, 18→20. Ties round up (18→20, 190→192).
Exempt — transcribe as drawn: frame-arithmetic values (366 = 390 − 2×12, 274 =
(1920 − 1372)/2) and dimensions attested identically across every instance (nav
height 50, mobile cover height 110). Installed in `src/styles/theme.css`
(`--spacing-fluid-md` max is 56).
