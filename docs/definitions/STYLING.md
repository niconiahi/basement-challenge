# Styling

The stylesheet is the design system. Tailwind v4 runs CSS-first: every token is declared in `@theme` in `src/styles/theme.css`, there is no `tailwind.config.ts`, and because theme tokens are native CSS variables they are readable by plain CSS, JavaScript, and any future canvas work from the same single source. `src/styles/app.css` is the sole entry — it imports Tailwind, then `theme.css`, `typography.css`, and the shared component styles — which keeps Tailwind's pipeline and layer ordering deterministic.

## Tokens

The palette is six primitives, and that is the entire global color vocabulary:

```css
--color-black: #000000;
--color-white: #e6e6e6;
--color-grey-dark: #2e2e2e;
--color-grey: #666666;
--color-grey-light: #c4c4c4;
--color-accent: #ff4d00;
```

There is no global semantic layer (`--color-surface`, `--color-text`) — with one site and one look, that layer would be indirection pointing at one place. Instead every component declares its own role tokens on its root and reads only those. The law, applied uniformly: a primitive appears only on the right-hand side of a `--<component>-*` declaration, and every consuming rule (`color`, `background`, `border`) reads the component token. Variants, states, and hovers work by reassigning role tokens, never raw values, which makes the house black↔white inversion hover a two-line swap:

```css
.button {
  --button-background: var(--color-black);
  --button-foreground: var(--color-white);
  background-color: var(--button-background);
  color: var(--button-foreground);
}

.button.primary.dark:is(:hover) {
  --button-background: var(--color-white);
  --button-foreground: var(--color-black);
}
```

Dark colorways follow the same mechanics from the outside: the post page's `.post` root reassigns `--chip-background` and the chips flip to their dark scheme without knowing why. Two narrow exceptions are allowed. Gradient and shadow effects (the button highlight, the hero glow, the header pill) keep raw literals because they are effects, not color roles; and `.chip` reads `var(--chip-background, var(--color-white))` with an inline fallback instead of a root default, because a root default would shadow the value ancestors reassign.

## Components as CSS classes

Every design-system component is a semantic class in `@layer components` — `.button`, `.post-card`, `.chip`, `.tabs`, `.header`, `.footer`, `.prose` — written in plain nested CSS over the theme variables. Markup reads `<button class="button secondary dark">`; modifiers are bare chained classes named after the Figma variants, and state styling hangs off ARIA attributes (`aria-current` marks the active tab) wherever an attribute exists. Tailwind utilities stay atomic — layout, spacing, one-off nudges — and win over component classes by layer order when composed. There is no cva, no tailwind-variants, no tailwind-merge, no clsx: with component classes carrying the identity, there are no long conditional class strings to manage.

The type-kit is the other half. Each Figma type style is one `@utility`, bundling size, weight, leading, tracking, and transform, so markup states the role and stays free to pick the a11y-correct element:

```css
@utility text-semibold-xl {
  font-size: var(--fluid-text-semibold-xl);
  font-weight: 600;
  line-height: 0.9;
  letter-spacing: -0.04em;
}
```

Single-purpose type styles are utilities; multi-property component identities are classes — two layers, each doing what it is shaped for.

## Fluid sizing

There is exactly one structural breakpoint. Tailwind's default screen scale is cleared and a single named token replaces it:

```css
--breakpoint-*: initial;
--breakpoint-desktop: 64rem;
```

Every width-conditional rule in the codebase is a `@variant desktop` block. Layout topology flips once — portrait tablets get the mobile layout, landscape ones desktop — grounded in traffic research: mobile lives at 360–430px, desktop at 1280–1920, and tablets are around 1.5% of traffic.

Everything else scales fluidly instead of snapping. Type and spacing tokens are Utopia-style `clamp()` expressions interpolating between the two Figma frames, whose widths are literally the calculator's inputs: root 16px, min viewport 390px (the mobile frame), max viewport 1920px (the desktop frame). For a token drawn at 40px mobile and 76px desktop, min and max are just px÷16 (2.5rem and 4.75rem), and the preferred term is the straight line through the two points, split into a `vw` slope and a `rem` intercept:

```css
--fluid-text-semibold-xl: clamp(2.5rem, 1.9265rem + 2.3529vw, 4.75rem);
```

The rem-in-slope form matters for accessibility: a pure-viewport preferred term freezes under browser zoom and fails WCAG 1.4.4, while the rem part keeps the token responsive to the user's font-size setting. The scary decimals are generated output behind a stable four-number interface — to change a token, enter the new mobile/desktop px pair at utopia.fyi with 16/390/1920 and paste the emitted clamp. Never hand-edit the decimals; changing the three fixed inputs means regenerating every token.

The clamps are correct at both Figma frames and everywhere between, which is the point: a breakpoint pair of hard values would be more code (two values per token to keep in sync), snap mid-range, and grow more breakpoints the first time a tablet looks off.

## The grid

The page layout is one grid, declared exactly once, on `<body>`, in `src/app/(site)/styles.css`:

```css
@layer base {
  body {
    display: grid;

    grid-template-columns:
      [far-start] var(--spacing-inset)
      [start] minmax(0, 1fr) [end]
      var(--spacing-inset) [far-end];
  }

  main {
    grid-column: start / end;
  }

  @variant desktop {
    body {
      grid-template-columns: var(--grid-template-columns-content);
      max-width: var(--container-content);
      column-gap: var(--gap-content);
      margin-inline: auto;
    }
  }
}
```

Mobile is three tracks: the content column bracketed by two gutter tracks of `--spacing-inset` width. The gutters are real tracks, not padding, which is what lets `far-start / far-end` mean "the true viewport edge" on mobile. The desktop template swaps in sixteen tracks and the width cap:

```css
--grid-template-columns-content: [far-start]
  repeat(2, minmax(0, 1fr)) [start]
  repeat(12, minmax(0, 1fr)) [end]
  repeat(2, minmax(0, 1fr)) [far-end];
--container-content: 115rem;
```

Twelve content columns sit between `start` and `end`, with two bleed columns on each side reaching out to `far-start` and `far-end`. The tracks are `minmax(0, 1fr)`, not bare `1fr`, so a wide child cannot blow the column out through the auto minimum. The grid centers inside the 115rem cap with `--gap-content` between columns; below the cap the inset is the gutter, above it the cap takes over — inset and cap never coexist.

The contract is the four named lines, present in both templates: `grid-column: start / end` is the content width and `far-start / far-end` is full bleed, at every viewport width, with no media query at the call site. Everything else positions numerically.

### Positioning and spanning

Sections that need interior columns re-enter the body grid through `subgrid` rather than redefining tracks. The post page shows the whole pattern:

```css
@variant desktop {
  .post {
    grid-column: start / far-end;
    display: grid;
    grid-template-columns: subgrid;
  }

  .post > * {
    grid-column: start / end;
  }

  .post > .prose,
  .post > .prev-next {
    grid-column: 3 / 11;
  }
}
```

`.post` claims its span of the body tracks (out to `far-end`, because its related-posts row bleeds rightward), declares `subgrid`, and its children now address the same shared tracks — the named lines relay through. Children default to the content span, and the article measure is the interior span `3 / 11` (eight of the twelve columns), a grid placement rather than a `max-width` token. The conventions: interior placements are numeric lines and spans, they appear only inside `@variant desktop` blocks, and below the breakpoint everything stacks in the single mobile column with no placement rules at all.

The grid is unconditional for `(site)` routes and invisible to `/studio` — `styles.css` is imported by the `(site)` layout and code-splits with it, so the Studio never loads it. Route-specific page styles (the blog index's card grid, the post page above) live next to their route and load only with it; the blog card grid is the one intrinsic grid left (`repeat(auto-fit, minmax(…, 1fr))`, column count as an output, not a breakpoint decision), and the post card carries the one container query because it renders in two differently-sized containers (featured versus grid cell).

Two consequences of the single-grid model are accepted, not regressions: above the 115rem cap, full-bleed chrome (the footer's top rule, the hero glow) caps to the content width instead of reaching the viewport edge; and in the band between the breakpoint and the cap, content runs edge-to-edge on the inset gutters rather than keeping a wider fixed gutter.

### Layout token family

The grid's tokens share the `-content` suffix so track, gap, and cap read as one family, and each lives in the Tailwind namespace whose utility it should generate: `--grid-template-columns-content` (usable as `grid-cols-content`), `--gap-content` (`gap-content`), `--container-content` (the cap), and `--spacing-inset` (the mobile edge inset, usable as padding utilities). `--breakpoint-desktop` completes the set as the sole breakpoint.

## Details

Headings get `text-wrap: balance`, prose gets `pretty`. The cover-less card variant styles itself with `:has()` (`.post-card:not(:has(.cover))`) instead of a modifier class. Fonts are vendored — Geist and Geist Mono woff2 files in `src/assets/fonts/` loaded through `next/font/local`, with TTF siblings for the OG-image renderer, which cannot consume woff2. Icons are inline Figma-exported SVG components filled with `currentColor`, so the component classes' role tokens color them for free — a handful of glyphs, no icon library.
