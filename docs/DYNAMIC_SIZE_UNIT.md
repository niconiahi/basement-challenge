# Dynamic size units (fluid `clamp()`)

How the fluid type and spacing tokens in `src/styles/theme.css` work, and how
to change them without hand-doing any math.

## TL;DR

Every fluid token is one line:

```css
--fluid-text-semibold-xl: clamp(2.5rem, 1.9265rem + 2.3529vw, 4.75rem); /* 40→76 */
```

- `clamp(MIN, PREFERRED, MAX)` returns `PREFERRED`, but never below `MIN` or
  above `MAX`. It's just `max(MIN, min(PREFERRED, MAX))`.
- **MIN / MAX** are your two Figma sizes, divided by 16. Nothing computed.
- **PREFERRED** is the sloped line that carries the value between them. The
  only part a calculator produces.
- The `/* 40→76 */` comment is the two Figma px sizes (mobile → desktop).

You never hand-edit the decimals. You edit four inputs in
[utopia.fyi](https://utopia.fyi/type/calculator) and paste the result.

## The four inputs (constant across the whole file)

| Input          | Value  | Meaning                                    |
| -------------- | ------ | ------------------------------------------ |
| Root font size | 16px   | so `1rem = 16px`                           |
| Min viewport   | 390px  | the mobile Figma frame width               |
| Max viewport   | 1920px | the desktop Figma frame width              |
| Min / max size | per token | the mobile / desktop value from Figma   |

Only the last row changes per token. The 16 / 390 / 1920 are fixed — if you
change them you must regenerate **every** token.

## How each argument is computed

Take `--fluid-text-semibold-xl`: Figma gives **40px on mobile, 76px on desktop**.

### MIN and MAX — trivial, just px ÷ 16

```
MIN = 40 / 16 = 2.5rem     (mobile Figma size)
MAX = 76 / 16 = 4.75rem    (desktop Figma size)
```

That is the entire computation for MIN and MAX. Using `rem` instead of raw
`px` is for accessibility (respects the user's browser font-size setting); the
÷16 is only the px→rem conversion.

### PREFERRED — the line, `rem_part + vw_part`

clamp does **not** interpolate between MIN and MAX on its own — they're just a
floor and a ceiling. The middle term is the only thing that scales, and it
needs `vw` (viewport width) to know how wide the screen is.

Two points — `(390px, 40px)` and `(1920px, 76px)` — define one straight line
`size = slope × width + intercept`:

```
slope     = (maxSize − minSize) / (maxVW − minVW)
          = (76 − 40) / (1920 − 390) = 36 / 1530 = 0.0235294
vw part   = slope × 100                              = 2.3529vw

intercept = minSize − slope × minVW
          = 40 − 0.0235294 × 390 = 30.8235px
rem part  = intercept / 16                           = 1.9265rem
```

Result — exactly what's in the file:

```css
clamp(2.5rem, 1.9265rem + 2.3529vw, 4.75rem)
```

```
size
76px ┤              ______  MAX  (ceiling clamps here)
     │           __/
     │        __/   ← PREFERRED (the line) does all the moving
     │     __/
40px ┤____/  MIN   (floor clamps here)
     └────────────────────── viewport width
     390px             1920px
```

Below 390px the text stays at 40px; above 1920px it stays at 76px; between,
it slides smoothly. It is correct at both Figma frames and everywhere between.

## `vw` is the window, not the container

`vw` = 1% of the **viewport** (browser window). The font size is identical
whether the text lives in a 300px sidebar or a 1200px column — it only tracks
window width. If you ever need "scale to the container instead of the window,"
that's a different unit — `cqw` with `container-type: inline-size` — not used
in this codebase.

> Note: `src/app/(site)/post/[slug]/page.tsx` has a clamp whose MIN/MAX are a
> *container width* (`clamp(366px, 65.75vw + 110px, 1372px)`). Same math, but
> there the clamped property is the element's width, not a font size. Don't
> confuse it with the type tokens.

## Why not just two hard sizes at a breakpoint?

Tempting, but it's more code and worse behavior, not less:

```css
/* the "simple" version — actually 2 values split across two blocks */
--fluid-text-semibold-xl: 2.5rem;
@media (min-width: 1024px) { :root { --fluid-text-semibold-xl: 4.75rem; } }
```

- Longer, and every token now has two values to keep in sync.
- Snaps at the breakpoint; a 768px tablet gets the wrong size.
- Grows: one breakpoint becomes three the first time tablet looks off.

The scary decimals are generated output behind a stable four-number
interface — they are not the maintenance surface. Keep clamp.

## To change a token

1. Open [utopia.fyi/type/calculator](https://utopia.fyi/type/calculator).
2. Set min viewport `390`, max viewport `1920`, base `16`.
3. Enter the new mobile / desktop px sizes from Figma.
4. Paste the emitted `clamp(...)` over the token.
5. Update the `/* min→max */` comment to the new px pair.

The spacing tokens (`--spacing-*`) are generated the exact same way; only the
min/max sizes differ.
