# Icon inventory

Type: research
Status: resolved

## Question

From the Figma file (`docs/FIGMA.md`), inventory every icon/glyph used across the
frames (arrows, logo marks, any UI glyphs): name, where it appears, and the SVG
export (exported with `currentColor`-able fills). Output feeds the inline
`<Name>Icon` components (`docs/NAMING.md` §5). Save exported SVGs under
`.scratch/03-pages/assets/icons/`.

## Answer

Inventory complete (2026-08-04, after the Figma plan upgrade unblocked the MCP
tools). Every candidate icon host was opened — Desktop/Mobile Nav Bar (`6:12754` /
`155:4348`), Desktop/Mobile Footer (`19:874` / `158:4642`), and all five button
variants (`6:12710`, `6:12723`, `7:3714`, `7:3716`, `13:1677`). The whole site
needs only **three** inline icon components; the buttons turned out to contain no
glyphs at all (text-only frames — no `ArrowIcon` needed anywhere).

### Icon set (SVGs under `.scratch/03-pages/assets/icons/`)

- **`BasementIcon`** — the `basement.` wordmark. Appears in the Desktop Nav Bar
  (`6:12729`, 123 × 46), Mobile Nav Bar (`155:4309`, identical frame), and the OG
  frame (`15:600`). Two exports of the same letterforms are saved:
  `nav-logo.svg` (123 × 46, single path filled `white`) and
  `basement-wordmark.svg` (227.8 × 31.9, filled `#E6E6E6`). One component; the
  single fill becomes `currentColor`.
- **`MenuIcon`** — hamburger, Mobile Nav Bar only (`155:4335`, 40 × 10.5). Saved
  as `menu.svg`: three `<path>` horizontal lines **stroked** `#E6E6E6` — here it
  is the `stroke`, not a fill, that becomes `currentColor`.
- **`SodaIcon`** — the "Proud Member of SoDA" badge in both footers' bottom row
  (`19:869` desktop 20.7 × 24, `158:4587` mobile — same art scaled). Saved as
  `soda.svg`. It is **two-tone** (`#666666` plate + `black` glyphs), so it is the
  one icon that does *not* take `currentColor`; keep its fills baked in.

### Excluded from the icon set

- The giant footer `basement` wordmark (`19:870` desktop 1378 × 193, `158:4588`
  mobile — same art) carries a linear-gradient fill plus a blur/noise filter:
  decorative display art, not an icon. Reference copy saved as
  `footer-wordmark.svg` but it should ship as art, not a `currentColor` component.
- The OG frame's `Ellipse 4265`/`4266` gradient-noise glows — decorative
  backgrounds, not saved under `assets/icons/`.
- Typed-character glyphs needing no SVG: the `←` in `GO BACK` (Blog Post desktop
  `9:709`, mobile `158:5018`) and the `↓` in `SCROLL TO READ MORE ↓` (Typekit
  frames) are characters inside text nodes, not vector layers.

### Secondary goal: Footer internal padding (layout-measurements gap)

Measured from the footer symbols' metadata (child offsets inside the symbol):

- **Desktop Footer** (`19:874`, 1920 × 550): horizontal padding **≈ 270.8px** each
  side (content block `19:839` spans x 270.78 → 1649.22, symmetric); top padding
  **35px** (link columns start at y = 35); bottom padding **≈ 15.6px** (copyright
  line ends at y = 534.4). The top border `Line 64` sits at y = 0.
- **Mobile Footer** (`158:4642`, 390 × 334): link columns start at **x = 22 /
  y ≈ 20.1** (top-left padding); the bottom row is tighter and asymmetric —
  copyright at x ≈ 8.8, SoDA row ending ≈ 15.2px from the right edge, bottom
  padding ≈ 9px (copyright baseline block ends at y = 325). The giant wordmark
  bleeds full-width (x = −3, width 413.7 on a 390 frame).
