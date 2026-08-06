/* fluid() → clamp() expander. Utopia slope/intercept math (utopia.fyi/blog/clamp).
   Author a token with only its two endpoints — the mobile-frame value and the
   desktop-frame value — and this fills in the interpolation:

     --footer-space-sm: fluid(0.5rem, 1rem);
       → clamp(0.5rem, 0.3725rem + 0.5229vw, 1rem)

   Runs AFTER @tailwindcss/postcss so @imports are already inlined and @theme is
   expanded (Tailwind owns import bundling; a pre-Tailwind pass wouldn't see into
   the component/theme files). Emits plain clamp(), so nothing ships to browsers
   that isn't universally supported.

   ponytail: the two frame widths are the design's constants (the only viewport
   sizes Figma draws), not config — hardcoded here as the single source of truth. */

const VW_MIN = 390 // mobile Figma frame
const VW_MAX = 1920 // desktop Figma frame
const ROOT = 16 // px per rem
const SPACING = 4 // px per --spacing() step (Tailwind base 0.25rem, not overridden here)

// 4 decimals, trailing zeros stripped — matches the repo's existing hand-computed terms
const round = (n) => Number(n.toFixed(4))

// an endpoint may be a rem/px length or a Tailwind spacing step, resolved statically
// (fluid runs after Tailwind, so a runtime calc/var left in the output would never
// interpolate). Tailwind has already rewritten --spacing(n) by the time we see it:
// n=1 → var(--spacing); otherwise calc(var(--spacing) * n). We accept those forms
// plus the raw --spacing(n) (in case this ever runs before Tailwind / in tests).
function toPx(v) {
  const s = v.trim()
  if (/^var\(\s*--spacing\s*\)$/.test(s)) return SPACING
  const m = s.match(
    /^(?:calc\(\s*var\(\s*--spacing\s*\)\s*\*\s*([\d.]+)\s*\)|--spacing\(\s*([\d.]+)\s*\))$/,
  )
  if (m) return Number.parseFloat(m[1] ?? m[2]) * SPACING
  return s.endsWith("rem")
    ? Number.parseFloat(s) * ROOT
    : Number.parseFloat(s)
}

// keep the intercept in rem (not px) so the value still scales under browser
// zoom / root-font changes — WCAG 1.4.4 (see docs/research/device_sizes_and_fluid_first.md).
// bounds are normalized to rem so --spacing() never survives into the output.
export function expand(min, max) {
  const minPx = toPx(min)
  const maxPx = toPx(max)
  if (minPx === maxPx) return `${round(minPx / ROOT)}rem` // flat token — no clamp needed
  const slope = (maxPx - minPx) / (VW_MAX - VW_MIN)
  const interceptRem = (minPx - slope * VW_MIN) / ROOT
  const loRem = round(Math.min(minPx, maxPx) / ROOT) // clamp bounds ordered low→high
  const hiRem = round(Math.max(minPx, maxPx) / ROOT)
  return `clamp(${loRem}rem, ${round(interceptRem)}rem + ${round(slope * 100)}vw, ${hiRem}rem)`
}

// an arg is a bare length, a raw --spacing(n), or Tailwind's expanded spacing form
// (var(--spacing) / calc(var(--spacing) * n)); ponytail: a fluid() arg wrapping any
// other paren'd function (min, max, a nested calc…) needs real balanced-paren
// parsing — add it when a token actually needs it
const ARG = [
  String.raw`calc\(\s*var\(\s*--spacing\s*\)\s*\*\s*[\d.]+\s*\)`,
  String.raw`var\(\s*--spacing\s*\)`,
  String.raw`--spacing\(\s*[\d.]+\s*\)`,
  "[^,()][^,()]*",
].join("|")
const FLUID = new RegExp(
  String.raw`fluid\(\s*(${ARG})\s*,\s*(${ARG})\s*\)`,
  "g",
)

const plugin = () => ({
  postcssPlugin: "postcss-fluid",
  Declaration(decl) {
    if (!decl.value.includes("fluid(")) return
    decl.value = decl.value.replace(FLUID, (_, a, b) =>
      expand(a.trim(), b.trim()),
    )
  },
})
plugin.postcss = true

export default plugin
