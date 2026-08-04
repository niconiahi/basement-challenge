# Styles foundation

Status: done
Blocked by: 02

## Goal

The design language installed: color primitives, fluid space scale, and the ten
type-kit utilities — demonstrable on a throwaway demo route.

## Values

All exact values live beside this issue in `../research/typekit-colors.md` (type
roster + colors) and `../research/layout-measurements.md` (geometry + space
scale). Headlines:

- Colors in `@theme`: `--color-black #000000`, `--color-white #E6E6E6` (never
  `#FFFFFF`), `--color-grey-dark #2E2E2E`, `--color-grey #666666`,
  `--color-grey-light #C4C4C4`, `--color-accent #FF4D00`.
- Type-kit as `@utility text-<role>`: display 40→76, heading 24→38 (LH and LS
  interpolate too), lede 20→24, body and body-strong 14→16 are **fluid** (Utopia
  clamp between 390 and 1920, rem in the slope per WCAG 1.4.4 — body-strong
  tracks body per the research roster, so inline bold never outsizes its prose);
  title 24, ui 16, ui-strong 16, mono-label 14 (uppercase, Geist Mono 500), label 13 are
  **static**. All proportional styles get `font-feature-settings: "ss01" 1,
  "ss03" 1`.
- Fluid space tokens: gutter 12→274, content width 366→1372, grid gap 12→32,
  card padding 16→24, plus the six vertical-rhythm pairs from the layout research
  (12→32, 24→32, 40→55, 48→80, 80→108, 100→190).
- `lg` (64rem) stays the only structural breakpoint — nothing custom.

## Tasks

- [x] `theme.css`: primitives + fluid clamp() variables as above.
- [x] `typography.css`: the ten `text-<role>` utilities.
- [x] Throwaway `/demo` route rendering every utility and token swatch; verify
      fluid behavior 390→1920 and 200% zoom, then leave it for the pages spec to
      delete.

## Done when

`/demo` shows the full kit; resizing and zoom behave; build + Biome clean.
