# 01 — Token family + the `desktop` breakpoint

**What to build:** The grid, its gap, its cap, its inset, and the one breakpoint
all read as a single, framework-native family, and every existing call site uses
the new names — with zero change to how any page renders. This is the prefactor
that makes the real change easy: after it lands the tree is green and byte-identical,
just renamed.

- The 12-column track moves into Tailwind's native `--grid-template-columns-*`
  namespace as `--grid-template-columns-content`, carrying exactly two named lines,
  `[start]` and `[end]`, bracketing `repeat(12, minmax(0, 1fr))`. The bespoke
  grid-track variable is dropped.
- The inter-column gap moves into the native `--gap-*` namespace as `--gap-content`.
- The edge inset renames to `--spacing-inset` (staying in the spacing namespace so
  its padding utilities keep generating), naming its role as an inset from the
  viewport edge.
- `--breakpoint-desktop: 64rem` is registered in the native `--breakpoint-*`
  namespace and the default `sm`/`md`/`lg`/`xl` scale is cleared (`--breakpoint-*:
  initial`) — the app has exactly one breakpoint.
- Every width-conditional block switches to `@variant desktop { … }`: the two
  existing `@variant lg` blocks (header, footer) and the raw `@media (width >= 64rem)`
  blocks (post, introduction) unify onto the one self-documenting name.

**Blocked by:** None — can start immediately.

**Status:** done

- [ ] `--grid-template-columns-content` exists with `[start] repeat(12, minmax(0,1fr)) [end]`; the old bespoke grid-track variable is gone
- [ ] The inter-column gap lives at `--gap-content`; the edge inset lives at `--spacing-inset`
- [ ] `--breakpoint-desktop: 64rem` is registered and the default breakpoint scale is cleared
- [ ] No `@variant lg` or raw `@media (width >= 64rem)` remains; all are `@variant desktop`
- [ ] Every route (post, blog index, blog category, Studio) renders identically to before — pure rename, no layout change
- [ ] TypeScript, Sanity TypeGen, and Biome pass
