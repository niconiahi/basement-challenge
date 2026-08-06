# Making fluid `clamp()` sizing cleaner to author: native `@function`, typed arithmetic, and the pragmatic middle

Research date: 2026-08-06. The question is narrow and practical: this repo defines every fluid size as a hand-precomputed five-line `clamp()` (see `src/styles/theme.css`), e.g. `clamp(0.5rem, 0.3725rem + 0.5229vw, 1rem)`, and the author wants to stop writing — and stop *seeing* — the middle interpolation term (`0.3725rem + 0.5229vw`). The desired authoring surface is "give me only the min (from the mobile frame) and the max (from the desktop frame), state the viewport bounds once, and let the browser do the slope/intercept math." This note establishes, from primary sources, exactly which CSS features now make that possible, what they cost in browser support as of August 2026, and what the cleanest pattern is for a repo that can gate on modern Chromium versus one that must ship cross-browser. Sources are the owners of each claim: the CSSWG `css-mixins-1` and `css-values-4` drafts, MDN, caniuse, and the Chrome release notes; the shared viewport bounds used throughout the examples (390px mobile, 1920px desktop) are recovered from the repo's own precomputed terms.

## 0. The two enabling features, and why they are separate

There are two distinct modern CSS features in play, and conflating them is the main source of confusion. The first is **native custom functions** (`@function`), which lets the *callsite* become one line — `--fluid(0.5rem, 1rem)` instead of a five-line literal. The second is **typed arithmetic** (dividing a length by a length to get a unitless number inside `calc()`), which is what lets the browser *derive the interpolation* from raw min/max/viewport values instead of you precomputing the slope. The author's stated desire needs **both**, and — critically — it needs the second one even more than the first: without typed arithmetic, no runtime approach (function or raw `calc()`) can turn "just min and max" into a working fluid value, because the interpolation fraction `(100vw − vwMin) / (vwMax − vwMin)` is a length divided by a length. Everything below hinges on that fraction being legal.

## 1. Native CSS custom functions — `@function`

The `@function` at-rule is specified in the [CSS Functions and Mixins Module Level 1](https://drafts.csswg.org/css-mixins-1/) and documented on [MDN's `@function` reference](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@function). Its shape is `@function --name(<parameters>) [returns <css-type>]? { … result: <value>; }`. Parameters are dashed-ident custom properties, each optionally typed and optionally given a default: `<param> = --name <css-type>? [ : <default> ]?`. The function body is a declaration list that must contain a `result:` descriptor whose value is what the function returns; the body may declare local custom properties, may reference custom properties from the *calling* context (so a function can read a `--vw-min` defined on `:root`), and may branch on media/support queries. MDN's own examples establish each of these capabilities directly — a typed color argument with a default (`@function --transparent(--color <color>, --alpha <number>: 0.8) returns <color>`), a union-typed argument via `type()` (`--alpha type(<number> | <percentage>)`), a body that assembles a value from locals and arguments, and a body that switches on `@media (width < 700px)` to return a different `result`. Typed parameters behave like registered custom properties (the `@property` machinery), so a parameter typed `<length>` is guaranteed to arrive as a length and participates in calc type-checking.

For the fluid use case this means you can define one function whose callsites carry only the endpoints:

```css
:root {
  --vw-min: 390px;   /* mobile frame width  */
  --vw-max: 1920px;  /* desktop frame width */
}

@function --fluid(--min <length>, --max <length>) returns <length> {
  result: clamp(
    var(--min),
    var(--min) + (var(--max) - var(--min)) *
      (100cqw - var(--vw-min)) / (var(--vw-max) - var(--vw-min)),
    var(--max)
  );
}
```

and then write `--footer-space-sm: --fluid(0.5rem, 1rem);`. That body is only legal because of typed arithmetic (Section 2) — the `(100cqw − vwMin) / (vwMax − vwMin)` sub-expression divides a length by a length. `@function` alone does not add the division ability; it only relocates the (still-required) math out of the callsites and into one definition.

**Browser support (as of 2026-08-06).** `@function` shipped in **Chrome/Edge 139, stable 2025-08-05** ([Chrome 139 release notes](https://developer.chrome.com/release-notes/139); date per [the Chrome release schedule coverage](https://www.ghacks.net/2025/07/31/google-chrome-138-update-fixes-high-security-issue-early-139-stable-update-released/)). Per [caniuse `mdn-css_at-rules_function`](https://caniuse.com/mdn-css_at-rules_function), global support is ~66.6%; **Firefox is not supported** (checked through 152–156) and **Safari is not supported** (through 27, with Technology Preview unknown). MDN marks the feature **"Limited availability" / not Baseline**, with an explicit "check compatibility before production" warning. So `@function` is Chromium-only a year after landing, and there is no polyfill for an at-rule of this kind.

## 2. Typed arithmetic — the real unlock — and the pure-`calc()` formula

The classical fluid formula is `clamp(minSize, slope·100vw + intercept, maxSize)` where `slope = (maxSize − minSize) / (maxVW − minVW)` and `intercept = minSize − slope·minVW` — this is exactly [Utopia's derivation](https://utopia.fyi/blog/clamp/), which yields the familiar precomputed shape `clamp(1rem, 0.7143rem + 1.4286vw, 2rem)`. The repo's tokens are this formula frozen at author time. The reason it *has* to be frozen historically is that computing the slope at runtime requires dividing `(maxSize − minSize)` (a length) by `(maxVW − minVW)` (a length), and until recently `calc()` forbade any divisor that carried a unit.

That restriction is gone. **CSS typed arithmetic** — specified in [CSS Values and Units Level 4](https://drafts.csswg.org/css-values-4/#calc-type-checking) and documented in [MDN's "Using CSS typed arithmetic"](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_values_and_units/Using_CSS_typed_arithmetic) — permits dividing two values of the *same type* to produce a unitless number: "When a value of any numeric data type is divided by a value of the same type, the units cancel each other out, and you are left with a unitless value." MDN's canonical example is `calc(100vw / 1px)`, which resolves to the viewport width as a bare number, and it works across differing units of the same dimension (`calc(100vw / 1em)` → `62.5` when the viewport is 1000px and `1em` is 16px). The [MDN `calc()` reference](https://developer.mozilla.org/en-US/docs/Web/CSS/calc) states the rule directly: "when using the `calc()` function to divide numbers … supporting browsers allow units on both sides of the operand, provided they are of the same data type. For example, `100vw / 1px` is valid and results in a unitless value" (multiplication remains asymmetric — only one operand may carry a unit — since `200px * 4px` would be a meaningless area). This capability is the resolution of the long-running CSSWG request in [csswg-drafts #7448](https://github.com/w3c/csswg-drafts/issues/7448) (and its ancestor [#545](https://github.com/w3c/csswg-drafts/issues/545)).

With same-type division available, the interpolation no longer needs precomputing — you inline it against shared viewport bounds, and **min and max stay literally visible in the source**:

```css
:root {
  --vw-min: 390px;
  --vw-range: 1530px; /* 1920 − 390, stated once */
}

/* min and max are the only per-token numbers; no slope, no intercept */
--footer-space-sm: clamp(
  0.5rem,
  0.5rem + (1rem - 0.5rem) * (100cqw - var(--vw-min)) / var(--vw-range),
  1rem
);
```

The sub-term `(100cqw − 390px) / 1530px` is length÷length → a unitless progress ratio (0 at 390px, 1 at 1920px), multiplied by the `(1rem − 0.5rem)` length span and added to the `0.5rem` floor. Note the WCAG-1.4.4 guardrail the existing research already established (see `docs/research/device_sizes_and_fluid_first.md` §2.7): keeping `rem` in the span rather than a raw `vw` term preserves zoom/font-size scaling, and this formula does exactly that because the growth term is an `rem` span scaled by a unitless ratio.

**Browser support (as of 2026-08-06).** Same-type division shipped in **Chrome/Edge 140, stable 2025-09-02** ([confirmed via CSS-Tricks' "CSS Typed Arithmetic" write-up](https://css-tricks.com/css-typed-arithmetic/) and MDN's compat note; Chrome 140 date per [askvg's 140 changelog](https://www.askvg.com/google-chrome-140-and-later-versions-changelog/)). It is **not yet in Firefox or Safari** as of this date, and MDN flags it "check for browser compatibility." Because feature detection matters here, note the practical detector: `@supports (width: calc(100px / 1px * 1px))` (pattern per [nmn.sh, "Detecting support for length division in calc()"](https://nmn.sh/blog/2025-12-29-detecting-calc-division)) lets you branch to a precomputed fallback. **The upshot: the runtime "just min and max" dream requires Chrome/Edge 140+, and it is the typed-arithmetic gate — not `@function` — that sets the floor.** `@function` (139) without typed arithmetic (140) still cannot derive the slope; you would need 140 anyway, at which point the raw-`calc()` form already works and `@function` only improves the callsite ergonomics.

## 3. Which viewport unit: `vw`, `cqw`, `svw/lvw/dvw`

The examples above use `cqw` deliberately, but the choice is orthogonal to the authoring-cleanliness question — swap in `vw` and everything still holds. Per [MDN's length/viewport-units reference](https://developer.mozilla.org/en-US/docs/Web/CSS/length), `svw`/`lvw`/`dvw` are the small/large/dynamic *viewport-width* variants; they differ from `vw` only in how they treat retractable browser UI, which matters for full-height/full-width heroes but is irrelevant to interpolating a spacing token — for horizontal fluid sizing `vw` and `svw` are effectively identical because horizontal chrome doesn't move. The genuinely useful swap is **container units**: `1cqw` is 1% of the nearest query container's inline size ([MDN container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries)), so a fluid token expressed in `cqw` scales to the *component's* width rather than the viewport's, which is what you want for a card that appears both in a wide grid and a narrow sidebar (this repo has exactly that — `PostCard` in both `PostGrid` and `RelatedPosts`). Container units require an ancestor with `container-type: inline-size`; absent that, `cqw` falls back to the viewport (the small-viewport size). For viewport-anchored tokens like `--spacing-inset`, keep `vw`; for component-anchored ones, `cqw` composes better. Neither choice changes the `@function`/typed-arithmetic story.

## 4. The Tailwind v4 angle

This repo drives its tokens through Tailwind v4's `@theme` (see `src/styles/theme.css`), so the practical question is whether v4 offers any shortcut. Per the [Tailwind v4 functions-and-directives docs](https://tailwindcss.com/docs/functions-and-directives): **there is no built-in fluid or clamp helper.** The `--spacing()` function is unrelated — it multiplies the base spacing unit (`--spacing(4)` → `calc(var(--spacing) * 4)`) and does nothing for interpolation; `--alpha()` is for color opacity. What v4 *does* give you is the delivery mechanism the repo already uses: `@theme` tokens compile to ordinary `:root` custom properties, and any CSS function — including `clamp()` and (in a supporting browser) a native `@function` call — is valid on the right-hand side of a token. So a `--fluid()` definition would live in a plain CSS file (not inside `@theme`, which only wants token declarations), and `@theme { --spacing-fluid-sm: --fluid(1.5rem, 2rem); }` would reference it. One caveat worth verifying at integration time: v4's build passes CSS through Lightning CSS, and an unrecognized at-rule like `@function` may or may not survive that pass depending on the Lightning CSS version — this should be smoke-tested rather than assumed. For teams that want the clean authoring surface *today, cross-browser*, the ecosystem answer is a **build-time plugin** — [`fluid-tailwindcss`](https://www.npmjs.com/package/fluid-tailwindcss) and [`tailwind-clamp`](https://github.com/nicolas-cusan/tailwind-clamp) both let you write endpoints (`fl-p-4/8`, or a `clamp(...)` shorthand with viewport bounds) and emit a precomputed `clamp()` at build time — same ergonomics as `@function`, universal output, at the cost of a build dependency.

## 5. Trade-offs

The core tension is **authoring cleanliness versus resolved-endpoint visibility versus browser reach**. The current precomputed form is maximally compatible and, ironically, keeps the resolved slope visible — but that visible slope is precisely the noise the author objects to, and the endpoints are *not* directly visible (you read them from the `/* 8→16 */` comment, not the code). The runtime forms (raw `calc()` or `@function`) make the endpoints the only per-token numbers, which is the readability win, but they push the resolved intercept/slope out of sight entirely (a debugging cost: you can no longer eyeball "what's the value at 1200px?" without computing it) and they gate hard on Chromium 140+. The build-time form recovers universal browser support and lets authors write endpoints, but reintroduces a toolchain step and means the checked-in *source* differs from the shipped CSS. There is no option that is simultaneously one-line-authored, universally supported, and build-step-free as of August 2026 — the native features that would deliver all three are Chromium-only and roughly a year from Baseline given Firefox and Safari have not shipped either `@function` or typed arithmetic.

## 5.5. `--fluid` and media queries — does it replace `@variant desktop`?

For any property whose value merely *scales* between the mobile and desktop design sizes, `--fluid(--min, --max)` is a complete replacement for a breakpoint override — you declare it once and never touch a media query for that property. This is not a new property of `--fluid`; it is the defining property of `clamp()`-based fluid sizing, and this repo already relies on it. In `src/components/Footer/footer.css` the type sizes (`.footer .columns a`, `.footer .columns h2`, `.footer .bottom`, the SoDA glyph) are each declared with a single `clamp()` and have **no** counterpart inside the `@variant desktop { … }` block. The clamp interpolates continuously from the low-viewport value to the high-viewport value and pins flat outside the `--vw-min`/`--vw-max` range, so a second declaration in a media query would be redundant. `--fluid` changes only the *spelling* of that clamp, not this relationship — `font-size: --fluid(0.75rem, 1rem)` set once carries the full responsive behaviour.

The rule that decides whether a property belongs in `--fluid` or in a media query is **interpolates vs. snaps**. Fluid handles the continuous case (font-size, padding, gaps, glyph heights). Media queries (`@variant desktop`) handle genuine discontinuities that no clamp can express — the footer's block switches `.footer .columns` from `flex` / `space-between` to `subgrid` with fixed track placement, and flips `.wordmark` from bleeding past the gutters to content-width. Those are layout mode changes, not size interpolations, so they stay in the query; note the block does **no** `font-size` work, which is correct. So under a `--fluid` convention the `@variant desktop` blocks shrink to only the properties that snap, and every property that scales leaves them entirely.

There is one case where a fluid property still needs a media query: when you want a genuinely *different* endpoint past a breakpoint rather than the clamped-flat value — e.g. a token that should keep growing on ultrawide, or drop to an unrelated value on the smallest phones. Then you override the endpoints inside the query (`@variant desktop { --token: --fluid(1rem, 3rem); }` or reset `--min`/`--max`) and the function recomputes; you never re-derive an interpolation term by hand. That is the exception. The default remains: one `--fluid` line, zero media queries.

## 6. Recommendation and migration path

For a repo that can gate on modern Chromium (a challenge/portfolio project, an internal tool, or anything where a Firefox/Safari fallback is acceptable), the cleanest authoring pattern *right now* is **native `@function` + typed arithmetic**: define `--fluid(--min, --max)` and `--vw-min`/`--vw-range` once, and every token collapses to a single line carrying only its two endpoints — this is exactly the author's stated desire, with zero build step. Because it requires Chrome/Edge **140+** (the typed-arithmetic floor, stable 2025-09-02), pair it with an `@supports (width: calc(100px / 1px * 1px))` block that supplies the old precomputed `clamp()` as a fallback for Firefox/Safari, so the site degrades to correct-but-frozen sizing rather than breaking. If cross-browser production correctness without a runtime gate is required, prefer the **build-time route** (a small PostCSS/Sass `fluid()` that expands endpoints to a precomputed `clamp()`, or `fluid-tailwindcss`): identical authoring ergonomics, universal output, at the price of one dependency. Either way the migration is mechanical: the shared bounds `390px`/`1920px` are already baked into every existing term, so you introduce `--vw-min`/`--vw-range`, then replace each five-line literal with either `--fluid(min, max)` or `fluid(min, max)`, reading the two endpoints straight off the existing `/* 8→16 */`-style comments (which then become redundant and can go).

### Before / after — the footer token (`8→16px`, bounds `390→1920`)

```css
/* NOW — precomputed, 5 lines, slope visible / endpoints hidden in a comment */
--footer-space-sm: clamp(
  0.5rem,
  0.3725rem + 0.5229vw,
  1rem
); /* 8→16 */

/* AFTER A — pure calc(), typed arithmetic (Chrome/Edge 140+), endpoints visible */
:root { --vw-min: 390px; --vw-range: 1530px; } /* once, globally */
--footer-space-sm: clamp(
  0.5rem,
  0.5rem + (1rem - 0.5rem) * (100vw - var(--vw-min)) / var(--vw-range),
  1rem
);

/* AFTER B — native @function (Chrome/Edge 140+ effectively), one-line callsite */
@function --fluid(--min <length>, --max <length>) returns <length> {
  result: clamp(
    var(--min),
    var(--min) + (var(--max) - var(--min)) *
      (100vw - var(--vw-min)) / var(--vw-range),
    var(--max)
  );
}
--footer-space-sm: --fluid(0.5rem, 1rem);   /* the author's ideal surface */

/* AFTER C — build-time helper, universal browser support, endpoints visible */
--footer-space-sm: fluid(0.5rem, 1rem);      /* compiles to the NOW clamp() */
```

`AFTER B` is the target authoring surface the author described; `AFTER A` is the same capability without the `@function` sugar (useful if you want to avoid an at-rule Lightning CSS might not understand); `AFTER C` is the pragmatic choice if Firefox/Safari must be served today. All three erase the precomputed middle term the author dislikes.

## Sources

- CSSWG drafts: [CSS Functions and Mixins Level 1 (`@function`)](https://drafts.csswg.org/css-mixins-1/), [CSS Values and Units Level 4 (calc type-checking / typed arithmetic)](https://drafts.csswg.org/css-values-4/#calc-type-checking), [csswg-drafts #7448 — divide length by length](https://github.com/w3c/csswg-drafts/issues/7448), [#545 — allow same-type division](https://github.com/w3c/csswg-drafts/issues/545)
- MDN: [`@function` at-rule](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@function), [Using custom functions](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Custom_functions_and_mixins/Using_custom_functions), [Using CSS typed arithmetic](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_values_and_units/Using_CSS_typed_arithmetic), [`calc()`](https://developer.mozilla.org/en-US/docs/Web/CSS/calc), [length / viewport units](https://developer.mozilla.org/en-US/docs/Web/CSS/length), [Container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries)
- caniuse: [`@function` (`mdn-css_at-rules_function`)](https://caniuse.com/mdn-css_at-rules_function)
- Chrome: [Chrome 139 release notes](https://developer.chrome.com/release-notes/139) (stable 2025-08-05, per [ghacks](https://www.ghacks.net/2025/07/31/google-chrome-138-update-fixes-high-security-issue-early-139-stable-update-released/)); Chrome 140 stable 2025-09-02 ([askvg 140+ changelog](https://www.askvg.com/google-chrome-140-and-later-versions-changelog/))
- Utopia: [Using clamp — the fluid formula](https://utopia.fyi/blog/clamp/)
- Tailwind CSS v4: [Functions and directives](https://tailwindcss.com/docs/functions-and-directives); community fluid plugins [`fluid-tailwindcss`](https://www.npmjs.com/package/fluid-tailwindcss), [`tailwind-clamp`](https://github.com/nicolas-cusan/tailwind-clamp)
- Supporting write-ups: [CSS-Tricks — CSS Typed Arithmetic](https://css-tricks.com/css-typed-arithmetic/), [nmn.sh — Detecting support for length division in calc()](https://nmn.sh/blog/2025-12-29-detecting-calc-division)
</content>
</invoke>
