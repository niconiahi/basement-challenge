# Type-kit & color extraction

Type: research
Status: resolved

## Question

From the Figma file (`docs/FIGMA.md`), read the Typekit frame and the color styles:
the exact type-style roster (name, font, size, line-height, letter-spacing,
text-transform at both mobile and desktop frame sizes — they become the Utopia
min/max inputs) and every color value used (they become the `@theme` primitives:
black, white, greys, accent). Output feeds `theme.css` + `typography.css` in build
issue 03 and the `text-<role>` utility names per `docs/NAMING.md` §7.

## Answer

Extracted 2026-08-04 from Figma file `pJqx1DfFgQkw4cpPP173rt` via the Figma MCP
(`get_metadata` + `get_design_context` + `get_variable_defs`). Typekit frames:
`Desktop Typekit` = node `144:11582`, `Mobile Typekit` = node `158:4643`. All type
styles are **named Figma styles** (`Desktop/…`, `Mobile/…`), so the roster below is
exact, not eyeballed. Every proportional style ships with OpenType features
`"ss01" 1, "ss03" 1` (single-storey a / simplified g alternates of Geist) — carry
that into `typography.css` as `font-feature-settings`. Line-height is percentage
(unitless in CSS), letter-spacing is % of font size (use `em`).

### Type-style roster

| Figma style (desktop) | Family / weight | Size | LH | LS | Figma style (mobile) | Size | LH | LS |
|---|---|---|---|---|---|---|---|---|
| `Desktop/GEIST SEMIBOLD 76` | Geist SemiBold 600 | 76 | 90% | -4% | `Mobile/GEIST SEMIBOLD 40` | 40 | 90% | -4% |
| `Desktop/GEIST SEMIBOLD 38` | Geist SemiBold 600 | 38 | 95% | -4% | `Mobile/GEIST SEMIBOLD 24` | 24 | 110% | -3% |
| `Desktop/GEIST SEMIBOLD 24` | Geist SemiBold 600 | 24 | 110% | -3% | `Mobile/GEIST SEMIBOLD 24` (same) | 24 | 110% | -3% |
| `Desktop/GEIST REGULAR 24` | Geist Regular 400 | 24 | 110% | -3% | `Mobile/GEIST REGULAR 20` | 20 | 110% | -3% |
| `Desktop/GEIST SEMIBOLD 16` | Geist SemiBold 600 | 16 | 130% | 0 | `Mobile/GEIST SEMIBOLD 14` | 14 | 130% | 0 |
| `Desktop/GEIST REGULAR 16` | Geist Regular 400 | 16 | 130% | 0 | `Mobile/GEIST REGULAR 14` | 14 | 130% | 0 |
| `Desktop/GEIST MEDIUM 16` | Geist Medium 500 | 16 | 130% | 0 | *(reused as-is on mobile)* | 16 | 130% | 0 |
| `Desktop/GEIST MONO REGULAR 14` | **Geist Mono Medium 500** | 14 | 140% | -1% | `Mobile/GEIST MONO REGULAR 14` (identical) | 14 | 140% | -1% |
| `Desktop/GEIST SEMIBOLD 13` | Geist SemiBold 600 | 13 | 100% | 0 | `Mobile/GEIST SEMIBOLD 13` (identical) | 13 | 100% | 0 |

Three footnotes the table can't carry. First, the mono style is a lie in its own
name: `GEIST MONO REGULAR 14` actually resolves to **Geist Mono Medium (500)** —
trust the weight, not the name. It has no `text-transform` in the style itself, but
every usage in the comps sets uppercase content/casing, so bake `text-transform:
uppercase` into the utility. Second, the mobile Typekit frame contains the three
16px styles *unchanged* (they appear under their `Desktop/` names): 16 Medium, 16
Regular and 16 SemiBold stay 16px on mobile where used for chrome (secondary
buttons, footer links, quote attribution — all measure 21px line boxes on both
frames), while article prose measures 14px on mobile — i.e. body copy is fluid
14→16 but UI chrome is static 16. Third, on mobile the heading and title roles
collapse into the same `Mobile/GEIST SEMIBOLD 24` style: card titles and section
headings both measure 24/110% on the mobile comps, while desktop splits them into
38/95%/-4% (section headings, "Knowledge Is Meant to Be Shared", "Related Posts",
pull-quotes) and 24/110%/-3% (card titles). So `text-heading` interpolates size,
leading *and* tracking; `text-title` is flat.

### Proposed `text-<role>` utilities (Utopia min/max inputs, 390 → 1920 viewport)

| Utility | Min (mobile) | Max (desktop) | Weight | LH | LS | Notes |
|---|---|---|---|---|---|---|
| `text-display` | 40 | 76 | 600 | 90% | -4% | blog hero |
| `text-heading` | 24 | 38 | 600 | 110%→95% | -3%→-4% | section h2, pull-quote |
| `text-title` | 24 | 24 | 600 | 110% | -3% | card/post titles — static |
| `text-lede` | 20 | 24 | 400 | 110% | -3% | post excerpt/intro paragraph |
| `text-body` | 14 | 16 | 400 | 130% | 0 | article prose |
| `text-body-strong` | 14 | 16 | 600 | 130% | 0 | bold prose / first paragraph |
| `text-ui` | 16 | 16 | 500 | 130% | 0 | static chrome: nav, footer, attribution |
| `text-ui-strong` | 16 | 16 | 600 | 130% | 0 | static chrome, semibold rendition |
| `text-mono-label` | 14 | 14 | Geist Mono 500 | 140% | -1% | + `uppercase`; tabs, buttons, "SCROLL TO READ MORE" |
| `text-label` | 13 | 13 | 600 | 100% | 0 | dates, category chips, mobile attribution |

This keeps NAMING §7's provisional `text-display` / `text-heading` / `text-title` /
`text-body` / `text-mono-label` names and adds the roles the frame actually
demanded: `text-lede`, `text-body-strong`, the static `text-ui` pair, and
`text-label`. Only display, heading, lede and body need `clamp()`; the rest are
constants and can be plain values in `@theme`.

### Color primitives

The file carries exactly six color variables, identical across every frame checked
(Desktop Blog `19:993`, Blog Post `9:703`, Mobile Blog `155:4213`). Notably there is
**no pure `#FFFFFF` anywhere** — "white" is always the off-white `#E6E6E6` (a stray
duplicate alias `W1: #e6e6e6` exists in Mobile Blog; ignore it).

| Figma variable | Hex | Proposed `@theme` primitive |
|---|---|---|
| Basement Black | `#000000` | `--color-black` |
| Basement White | `#E6E6E6` | `--color-white` |
| Basement Dark Grey | `#2E2E2E` | `--color-grey-dark` |
| Basement Grey | `#666666` | `--color-grey` |
| Basement Light Grey | `#C4C4C4` | `--color-grey-light` |
| Basement Orange | `#FF4D00` | `--color-accent` |
