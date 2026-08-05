# Design-system values

Type: research
Status: resolved

## Question

From the Figma file (`docs/FIGMA.md`), extract the exact values the design-system
components need — colors, type, spacing, radii, container widths — per component in
the locked inventory (spec §Implementation Decisions), confirm or refute the
already-locked geometry (1372 container, 904 article column, 12/366 mobile,
nav 366×40 → 1372×50), and flag any disagreement with the transcriptions of record
(`../../01-foundation/research/layout-measurements.md`, `typekit-colors.md`,
`icon-inventory.md`) without overwriting them.

## Answer

Extracted 2026-08-04 from Figma file `pJqx1DfFgQkw4cpPP173rt` via the Figma MCP
(`get_metadata` on canvas `0:1`, `get_design_context` on the component symbols and
page fragments named per claim below). The locked geometry is **confirmed**: the
Desktop Nav Bar instances are 1372 × 50 (nodes 19:997 and 9:707, both at x = 274,
y = 23), the desktop article column is 904 (node 150:209 "Frame 2147230133" at
x = 508, w = 904), and mobile runs 12px margins with 366 content (Mobile Nav Bar
instance 155:4349 at x = 12, y = 12, w = 366; mobile card list 158:5096 at x = 12,
w = 366). The mobile nav is 366 × 40 (symbol 155:4348). All previously recorded
discrepancies (master nav symbol 1340 × 52, featured card at 509/902, post
fragments at x = 13/18, off-grid related grid) reappeared exactly as
layout-measurements.md describes them — nothing there needs revision.

### Frames overview

| Frame | Node | Size |
|---|---|---|
| Desktop Blog (index) | 19:993 | 1920 × 3243 |
| Blog Post (desktop) | 9:703 | 1920 × 3743 |
| Mobile Blog (index) | 155:4213 | 390 × 3038 |
| Mobile Blog Post | 158:4873 | 390 × 3570 |
| Desktop / Mobile Typekit | 144:11582 / 158:4643 | reference sheets |
| Desktop / Mobile Components | section 144:11847 / 155:4238 | component masters |
| OG | 15:584 | 1200 × 630 |

### Global values

Containers: 1372 desktop content (274 gutters on 1920), 904 article column
(centered, 508 each side), 366 mobile content (12 gutters on 390) — sources above.
Grid: 3 × 436 columns, 32 gap desktop (rows 150:142/150:182); single column, 12
gap mobile (158:5096).

The six color variables (`get_variable_defs`, unchanged from typekit-colors.md):
Basement Black `#000000`, Basement White `#E6E6E6`, Basement Dark Grey `#2E2E2E`,
Basement Grey `#666666`, Basement Light Grey `#C4C4C4`, Basement Orange `#FF4D00`.
This pass surfaced four **additional literal colors that are not variables**, all
component-local: the nav pill gradient `rgba(153,153,153,0.25)` →
`rgba(74,74,74,0.25)` left-to-right (symbols 6:12754, 155:4348); the light-section
card fill `rgba(252,252,252,0.25)` (node 19:1022); the featured-card fill
`rgba(58,58,58,0.25)` (node 19:1008); and the Main Button Light fill `#F8F8F8`
(symbol 6:12723). Type styles all match the typekit-colors.md roster exactly —
every proportional style carries `"ss01" 1, "ss03" 1`; the mono style is Geist
Mono **Medium 500**, 14/140%/-1% (-0.14px), uppercase in every use.

### Per-component values

**Header / Nav** — symbol 6:12754 "Desktop Nav Bar" (master 1340 × 52; trust the
1372 × 50 instances 19:997/9:707 per layout-measurements.md). Pill: radius 10,
horizontal gradient `rgba(153,153,153,0.25)` → `rgba(74,74,74,0.25)`, padding
left 16 / right 7.5 / y 8, justify-between. Logo `BasementIcon` 123 × 46
(6:12729). Link row gap 8; each link px-16 py-8, Geist SemiBold 16/130%,
`#E6E6E6`; the active "Blog" link is `#FF4D00` (node 6:12741). Right slot holds a
Main Button instance (7:3706, "Contact Us"). Mobile symbol 155:4348: 366 × 40,
same gradient and radius 10, padding left 8 / right 16 / y 8, logo 123 × 46
(clipped by the 40-high bar), `MenuIcon` 40 × 9.5 (155:4335).

**Button, main variant** — variant set 6:12722, symbols 6:12710 (Dark) and
6:12723 (Light); mobile duplicates 158:4700/4702 are identical. Height 36, px-32
py-8, radius 8, Geist Mono Medium 14/140%/-0.14px uppercase. Dark: flat black
fill + a bottom-center radial highlight `rgba(190,190,190)` at 30% opacity +
inset shadows `0 ±1px 2px rgba(255,255,255,0.1)`, text `#E6E6E6`. Light: `#F8F8F8`
fill + black radial highlight at 30%, text black. The index "LOAD MORE" is a Dark
instance 139 × 36 (19:1192 desktop, 158:4525 mobile).

**Button, secondary variant** — variant set 7:3715, symbols 7:3714 (Dark),
7:3716 (Light), 13:1677 (Grey); mobile duplicates 158:4704–4709 identical. px-8
py-4, radius 4, Geist Mono Medium 14, line-height **0.9** (the button overrides
the mono style's 1.4), -0.14px, uppercase, items-end. Dark = `#FF4D00` bg / black
text (the featured card's "READ FULL BLOG POST", 19:1020). Light = off-white bg /
black text (card "read more", 19:1034 renders `#E6E6E6`). Grey = `#666666` bg /
off-white text (prev/next, 151:593/151:597). Placed instances measure 91 × 21
("read more") and 83 × 21 ("previous"/"NEXT") — height 21 everywhere.

**PostCard (grid)** — "Blog Post Small" 19:1022 (with cover) / 19:1035 (coverless);
mobile 158:4408 / 158:4489. Fill `rgba(252,252,252,0.25)`, radius 16, padding 24
desktop / 16 mobile, column layout justify-between (button pinned bottom). Cover
image: full content width, height 137 desktop / 110 mobile, radius 6, gap 24 to
the text block (desktop; the metadata shows 16 between image bottom and text on
mobile). Text block gap 16 desktop (date → title → chips); mobile stacks measure
date → title 21, title → chips ~8 (nodes 158:4413–4415). Date: Geist SemiBold
13/100%, `#666` (19:1027). Title: Geist SemiBold 24/110%/-0.72px, black (19:1028).
Chip row gap 4. Desktop card totals 436 wide × 400 (with cover) / 250 (coverless);
mobile 366 wide, height content-driven.

**PostCard (featured)** — 19:1008 "Frame 850837291" (902 × 394 drawn; normalize to
904 per layout-measurements.md); mobile 155:4364 (366 × 360). Fill
`rgba(58,58,58,0.25)`, radius 16, padding left 16 / right 8 / y 8, row layout
gap 48. Image 482.7 × 359.7, radius 6. Right column 325 wide, centered, outer
gap 24 (text block ↔ button), inner gap 16 (date → title → chips → excerpt).
Date 13 SemiBold `#C4C4C4` (19:1012); title Geist SemiBold 38/95%/-1.52px
`#E6E6E6` (19:1013); excerpt Geist Regular 16/130% `#C4C4C4` (19:1019); CTA is
the Dark (orange) Secondary Button (19:1020).

**CategoryChip** — Geist SemiBold 13/100%, px-2, **no radius**, chips gap 4. Three
colorways as drawn: light-section cards bg `#E6E6E6` text `#C4C4C4` (19:1030);
featured card bg `#2E2E2E` text `#C4C4C4` (19:1015); post meta row bg `#2E2E2E`
text `#E6E6E6` (9:1631). See discrepancies.

**CategoryTabs** — desktop 19:1000, mobile 158:4393. Geist Mono Medium
14/140%/-0.14px uppercase; active tab black, inactive `#666` (on the light
section). Gap 40 desktop, 24 mobile (child x-positions in the metadata dump),
confirming the layout doc's 24 → 40 fluid pair.

**PostGrid** — rows 150:142 (image cards, 436 × 400) and 150:182 (coverless,
436 × 250), both 1372 wide, column gap 32, row gap 32 (row y 1811 + 400 → 2243);
mobile list 158:5096 gap 12. Pure layout — values above are the grid's entirety.

**BackLink** — 150:296 (desktop), 158:5018 + 158:4881 (mobile). "← GO BACK" in
Geist Mono Medium 14/140%/-0.14px uppercase `#E6E6E6`, gap 8 to a full-width 1px
rule, then 60 to the title block (parent 150:298 gap-60). The `←` is a typed
character, not a vector (icon-inventory.md confirmed).

**Post header (title + lede)** — 150:297: title Geist SemiBold 38/95%/-1.52px
`#E6E6E6` left, right column 553 wide with lede Geist Regular 24/110%/-0.72px
(9:711) then gap 24 to the first paragraph Geist Regular 16/130% with underlined
inline links (9:712); the two-column row is 1255 wide, justify-between. Meta row
150:299: date + `#666` 4 × 4 square dot + authors, all Geist SemiBold 13 `#E6E6E6`,
gap 8, chips right-aligned; right-aligned block at y = 641 desktop, below the
intro on mobile (158:5019) — keep the drawn reorder.

**PostBody** — column 150:209 (904 wide) / 158:5044 (365 → normalize 366). h3
"About debugging" is Geist SemiBold 24/110% (10:1665 measures 36 high at 24px…
that is the 38-style's mobile sibling; the typekit roster's 24 SemiBold applies);
paragraphs Geist Regular 16/130% desktop, 14/130% mobile; bold lead paragraph
SemiBold same size. Block gaps step 48–80 per layout-measurements.md.

**AttributedQuote** — 150:208 (desktop) / 158:5049 (mobile). Quote: Geist
SemiBold 38/95%/-1.52px `#E6E6E6` (10:1667; mobile 24/110%). Gap 24 to the
attribution row: gap 8, name `#E6E6E6`, role `#666`, Geist SemiBold 16/130%
desktop (10:1669/10:1670), 13/100% mobile (158:5052/5053).

**PrevNextLink** — 151:586 (desktop) / 158:5059 (mobile). Two half-columns
(468 / 436 drawn); Grey Secondary Button + post-title label in Geist Mono Medium
14/140%/-0.14px uppercase `#E6E6E6`, gap 16 between button and label; mirrored
right side. Mobile drops the labels — buttons only, at the row's two ends
(158:5066, 158:5070).

**RelatedPosts** — heading "Related Posts" Geist SemiBold 38 desktop (10:1680) /
24-role mobile (158:5097), plus three Blog Post Small instances (desktop grid
150:210 — off-grid as drawn, normalize per layout-measurements.md; mobile stacked
366-wide cards 158:5079/5200/5212, gap 12).

**Footer** — symbol 19:874 (1920 × 550) / 158:4642 (390 × 334), bg black, 1px
top rule. Desktop: three link columns at x 270.78 / 504.78 / 738.78 (234 apart),
top 35; column heading Geist Mono Medium 14 uppercase `#FF4D00` (19:841), gap 16
to links; links Geist SemiBold 16/130% `#E6E6E6`, gap 8. Bottom row y ≈ 510–514:
copyright and "Proud Member of SoDA" both Geist Mono Medium 14 uppercase `#666`,
SoDA row gap 16, `SodaIcon` 20.7 × 24 (19:869). Giant gradient wordmark
1378.4 × 193.2 at y 300.46 (19:870) — decorative art per icon-inventory.md.
Mobile internal padding already captured in icon-inventory.md's secondary answer.
Gap-fill (2026-08-04, pre-flight for the chrome issue, `get_design_context` on
19:874 / 158:4642): the top rule `Line 64` strokes Basement Grey `#666666`. The
mobile footer's own type scale (158:4561–4587): column headings Geist Mono
Medium **12**/140%/-0.12px uppercase; links Geist SemiBold **12**/130%; heading →
links gap **13.858**, link gap **4** (desktop 16 and 8); bottom row (copyright +
SoDA) Geist Mono Medium **9**/-0.09px uppercase `#666`, SoDA glyph 10.77 × 12.475
(desktop 20.7 × 24). Fluid pairs, 4px-snapped where applicable: link/heading text
12→16 and 12→14, bottom row 9→14, heading gap 12→16, link gap 4→8, SoDA glyph
height 12→24.

**Icons** — no change to icon-inventory.md: `BasementIcon` (123 × 46 in both
navs), `MenuIcon` (40 × 9.5, stroke), `SodaIcon` (two-tone, fills baked). The
buttons remain glyph-free.

### Discrepancies

Nothing contradicts the recorded 1372 / 904 / 12-366 / nav-heights geometry; the
layout doc's normalization list stands as-is. Four genuinely new flags from this
pass. First, **the Secondary Button Light fill is ambiguous at the source**: the
master symbol 7:3716 exports as pure white (`#FFFFFF`), while every placed
instance (19:1034, 158:4420 etc.) renders Basement White `#E6E6E6` — since
typekit-colors.md records "no pure #FFFFFF anywhere" and the instances are what
the pages show, use `#E6E6E6` and treat the master as a stray. The same
master-vs-instance drift makes the Grey variant's text read `#FFFFFF` in the
symbol but `#E6E6E6` in instances — same resolution. Second, the **Main Button
Light fill is `#F8F8F8`** (symbol 6:12723), a seventh literal color absent from
the variable set and from typekit-colors.md's primitives table; it needs a home in
`@theme` (or a decision to snap it to `#E6E6E6`). Third, **CategoryChip text
color is inconsistent between contexts**: `#C4C4C4` on both light-section cards
and the featured card, but `#E6E6E6` in the post meta row (9:1632) — same 13
SemiBold, same `#2E2E2E` dark bg in the latter two, different text. Recommend two
role-token colorways (light bg / dark bg) and picking one text value per bg
rather than three literals. Fourth, the **post header's two-column row is 1255
wide** (150:297), not the 1371/1372 of the rule above it — the lede column
(553) is right-aligned to 1255, leaving 117 dead space to the content edge as
drawn; normalize to the 1372 container with the 553 lede column right-aligned, or
accept the drawn 1255 — either way it is an off-container width the layout doc
had not itemized.

### Locked resolutions (2026-08-04)

All four discrepancies above are resolved. (1) The Secondary Button Light fill —
and the Grey variant's text — uses the basement-white token `#E6E6E6`; the pure
`#FFFFFF` masters are strays. (2) The Main Button Light fill `#F8F8F8` snaps to
`#E6E6E6`; the palette stays at exactly six colors. (3) CategoryChip text is
`#C4C4C4` in every context via the chip's role token; the post meta row's
`#E6E6E6` is a stray. (4) The post header keeps its drawn 1255 width — it is
grid-exact, see below.

### Gap-fill: mobile card anatomy (2026-08-04, pre-flight for the card-system issue)

`get_design_context` on 155:4364 (mobile featured) and 158:4408 (mobile grid
card). The mobile featured card is the **same column anatomy as the grid card**
— padding 16, cover full-width h-110 radius 6, cover → text gap 16, text block
gap 8 (date → title → chips → excerpt), then the CTA — only the colorway and
extras differ: fill `rgba(58,58,58,0.25)`, date `#C4C4C4`, title `#E6E6E6`
(24/110%/-0.72), chips on `#2E2E2E`, a 14/130% `#C4C4C4` excerpt, and the
orange Secondary Button. Its drawn radius 11.424 and chip/button sub-pixel
paddings (1.428/2.856/5.712) are scale artifacts of a shrunken instance —
normalize to the component values (radius 16, chip px-2 gap-4, button px-8
py-4). So the featured row layout is desktop-only; at mobile widths featured
and grid cards share one column layout and placement only drives colors,
excerpt, and CTA. The mobile grid card (158:4408) refines two
layout-measurements.md readings: its text block gap is a uniform **8** (the
"date → title 21" was a line-box artifact), giving fluid pairs text-gap 8→16
and cover → text 16→24 (= the card-padding pair); and content → button is an
explicit **gap 32** (not justify-between), which desktop's pinned button
subsumes as `justify-content: space-between` + `gap 32`.

### Gap-fill: blog index sections (2026-08-05, pre-flight for the blog-index issue)

`get_metadata` on frames 19:993 / 155:4213 plus `get_design_context` on the hero
ellipse 19:994. Both headings are the **display role**: hero heading 19:998
(1058.7 wide, 3×68 lines desktop; 155:4356 mobile) and list heading 19:1191
("Knowledge Is Meant to Be Shared", 2×68 desktop / 158:4383 3×36 mobile).

Vertical rhythm, mobile → desktop drawn (4px-snapped pair): nav bottom → hero
heading 11 → 98 (**12→96**); hero heading → featured 100.2 → 296 (**100→296**);
featured → light section 100.8 → 285.9 (**reuse 100→296**; desktop lands 296 vs
drawn ~286 — invisible in the black field); light-section heading offset 12.9 →
58 (**16→56**, already locked in layout-measurements.md); list heading → tabs
155.4 → 192 (**156→192** — the drawn mobile 155 is far off fluid-2xl's 100 min,
so this pair supersedes the earlier ≈155/192 cluster guess); tabs → grid
11.2 → 55 (**12→56** — refines layout-measurements.md's mobile "≈31", which was
measured to a different edge); grid → LOAD MORE 40 → 95.6 (**40→96**); LOAD
MORE → footer 40.6 → 67.9 (**40→68**). Composed hero top padding (absolute
header: offset + nav height + gap) = **64→170**.

The featured slot is the 8-col span (904) centered in the container (x=508);
full-width at mobile. Tab row: single line, gap 24→40 confirmed, drawn
overflowing the 390 viewport (row at x=18, 378 wide, BRANDING clipped) —
build as an overflow-x scroll row. Grid → 3×436/gap-32 desktop, single-column
gap-12 mobile, LOAD MORE (Main Button Dark, 139×36) centered below.

**Hero glow** — ellipse 19:994 (desktop 2447.9×1243.6 at x=-301.5, y=472;
mobile 155:4362 805.7×535.1 at x=-207.9, y=276), horizontally centered, top
edge ≈35–36% of section height at both breakpoints. Fill: vertical linear
gradient `#FF4D00` at 2.9% → black at 45%, clipped to the ellipse, plus
Gaussian blur 25 and a fractal-noise grain overlay (rgba(0,0,0,0.25) discrete
alpha). CSS transcription: blurred `border-radius: 50%` pseudo-element with
`linear-gradient(#FF4D00 2.9%, #000 45%)`, width max(127.5vw, 806px) / height
max(64.8vw, 535px) (each drawn size expressed in the other breakpoint's terms —
the two draws don't share one proportion; the desktop vw values floor at the
mobile px draw). The noise grain is omitted — sub-pixel texture, not geometry.

### The implicit 12-column grid (key finding)

The desktop frames are composed on an implicit 12-column grid over the 1372
container: column 85, gutter 32 (12×85 + 11×32 = 1372, verified arithmetically
against every measured width; the frame carries a matching layout-grid overlay).
The recurring widths are column spans, not independent values: 436 (card column)
= 4 cols, 553 (post-header lede) = 5 cols starting at column 7 (x = 702), 904
(article column) = 8 cols, 1255 (post-header row) = 11 cols with column 12 left
empty, 1372 = all 12. The drawn 902/1371 near-misses are 1px off their 8- and
12-col spans, so the layout doc's normalizations to 904/1372 are grid snaps, not
arbitrary tidying. The grid is desktop-only — mobile's 366/12 does not decompose
onto it.

Token-wise nothing new is needed: `grid grid-cols-12` with `gap: var(--spacing-grid)`
inside the content container yields 85px columns emergently at 1372 (twelve 1fr
tracks), and scales fluidly below it. Executors transcribe desktop widths as
column spans (`col-span-4`, `col-span-5`, `col-span-8`, `col-span-11`), never as
pixel widths; 85 is deliberately not a token.
