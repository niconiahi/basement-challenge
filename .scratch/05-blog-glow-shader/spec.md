# Spec: blog glow shader

Status: open
Labels: ready-for-agent
Blocked by: 04-launch
Locked inputs: `docs/research/threejs_shader_decoration.md` (the full performance / loading / WebGPU-vs-WebGL investigation this spec is built on).

## Problem Statement

The blog hero's decoration behind the featured post is a static CSS radial glow —
a blurred orange-to-black ellipse (`.blog-hero::before`) with a small 4s rotate
drift. It reads as "dead tech": flat, non-interactive, the same on every visit.
The sibling `tobis` project shows what a next-gen version looks like — a
mouse-reactive GPU effect that responds to the cursor — and we want that class of
liveliness behind the featured card, without paying it back in Lighthouse score
(the launch spec targets ~100 across the board) or shipping a blank background to
users whose browser can't run it.

## Solution

From the reader's perspective: the orange field behind the featured post is alive
and reacts to the cursor — moving the mouse warps/brightens the glow toward the
pointer, giving the hero the same tactile quality as `tobis`, in the site's
orange-on-black palette (the gradient itself is gone). It only ever runs when it's
actually on screen and wanted; a reader who scrolls past it, backgrounds the tab,
or prefers reduced motion pays nothing for it, and a browser that can't run it
falls back seamlessly to today's CSS glow so no one sees a blank hole. It is the
last thing built, after the site is deployed and verified, and it can be removed
by deleting one component without touching the rest of the hero.

## User Stories

1. As a reader with a modern browser, I want the glow behind the featured post to react to my cursor, so that the hero feels alive instead of static.
2. As a reader, I want the effect to stay in the site's orange-on-black palette, so that it matches the rest of the blog hero.
3. As a reader who prefers reduced motion, I want the animated effect to never start, so that my OS-level motion preference is honored and I see a calm static background instead.
4. As a reader on a browser without WebGL support, I want to see the existing CSS orange glow instead of a blank rectangle, so that the hero never looks broken.
5. As a reader who scrolls down to read the post list, I want the shader to stop running once it leaves the viewport, so that my device isn't burning battery and main-thread time on an effect I can't see.
6. As a reader who switches to another tab, I want the effect to pause, so that a backgrounded blog costs nothing.
7. As a reader on a slow connection or device, I want the page's text and featured card to paint first and stay interactive, so that the decoration never delays the content I came for.
8. As the site reviewer running Lighthouse, I want the Three.js payload kept out of the initial route bundle, so that "Reduce unused JavaScript" and Total Blocking Time stay clean and the ~100 performance target holds.
9. As the site reviewer, I want the featured card's text/image to remain the LCP candidate, so that a late-loading canvas never becomes or delays the largest paint.
10. As the site reviewer, I want inserting the canvas to shift no layout, so that CLS stays at zero.
11. As the developer, I want the effect to be a single self-contained client component, so that I can defer it to last and delete it in one step if it misbehaves.
12. As the developer, I want `three` loaded only at runtime after the effect is confirmed wanted and on-screen, so that it never appears in the server render or the initial client chunk.
13. As the developer, I want the whole gating decision expressed as one pure predicate, so that the "should this run" logic is testable without a browser.
14. As the developer, I want the CSS glow to remain in place as the fallback layer, so that removing or failing to load the shader degrades to today's behavior with no extra work.
15. As a keyboard-only user, I want the decoration to be inert to focus and input, so that it never traps or diverts interaction (it is `pointer-events: none` and purely visual).
16. As a future maintainer, I want the WebGPU-vs-WebGL rationale captured, so that no one re-litigates why this is a WebGL fragment shader and not a `tobis`-style WebGPU fluid sim.

## Implementation Decisions

- **Substrate: WebGL2 single fragment shader — not WebGPU, not a fluid sim.** The `tobis` fluid sim is *forced* WebGPU-only because it needs compute shaders (three's WebGPURenderer does not run compute reliably on its WebGL2 fallback), which strands ~15–20% of 2026 visitors (older iOS/Safari <26, Firefox <141, Intel Macs) on a blank background. A mouse-reactive glow needs no simulation state — one full-screen quad, one `ShaderMaterial`, `u_mouse`/`u_time`/`u_resolution` uniforms — which runs on WebGL2 (Baseline, ~100% of users) and is ~50 KB gzipped lighter (`three/webgl` ≈79 KB vs `three/webgpu` ≈129 KB). Rationale and sources: `docs/research/threejs_shader_decoration.md` §3. `tobis` is kept as the reference for *structure* only.

- **Module built: one new `'use client'` component** (working name "hero glow") mounted inside `.blog-hero`, rendering a `position: absolute; inset: 0; pointer-events: none` canvas at `z-index` below the featured card and above the CSS glow. It replaces nothing structurally — the existing `.blog-hero::before` CSS glow stays as the fallback layer beneath it.

- **The `.blog-hero::before` CSS glow is retained as the fallback**, not deleted. When the shader runs it paints over it (fully opaque orange field); when the shader never initializes (reduced-motion, no WebGL, off-screen, SSR) the CSS glow is what shows. This is the single seam: the hero renders as today, plus one optional canvas layer on top.

- **Loading is layered:** the component is pulled in via `next/dynamic(() => import(...), { ssr: false })` from a client file (the vendored Next 16 docs forbid `ssr:false` inside a Server Component). The actual `await import('three')` happens *inside* an effect, only after the init predicate first goes true — so `three` is neither server-rendered nor in the initial client chunk. Imports are narrow named imports from `three` (never `import * as THREE`), and `three` + `three/webgpu` are never both imported (that defeats tree-shaking).

- **Init predicate (pure function, the test seam):** initialize iff `not prefers-reduced-motion` AND `WebGL2 capability OK` AND `IntersectionObserver isIntersecting`. This is a standalone pure function taking the boolean inputs and returning a boolean; the effect calls it and only then fires `import('three')` + renderer setup. `IntersectionObserver` may use a small `rootMargin` (e.g. `200px`) to warm up just before scroll-in.

- **Run gating:** the rAF loop starts only when on-screen and stops on IntersectionObserver leave AND on `visibilitychange`/`document.hidden`. rAF already auto-throttles hidden *tabs*, but does NOT pause a canvas scrolled off-screen in a visible tab — the IntersectionObserver stop is the fix for that (the specific flaw `tobis` has). The `visibilitychange` stop is defense-in-depth.

- **Renderer hygiene (from the `tobis` reference):** `devicePixelRatio` capped at `Math.min(dpr, 2)`; canvas sized to its container, not the viewport; pointer reactivity via a `pointermove` handler writing a normalized `u_mouse` uniform; full teardown on unmount (dispose renderer/material/geometry, remove listeners, cancel the loop). No `tweakpane` — that was `tobis`'s dev-tuning crutch; tuning constants are inlined.

- **Palette:** orange-on-black to match the hero. Reuse the hero's orange (`#ff4d00`, the current gradient's stop) and black field as the shader's color inputs so it reads as the same decoration, animated.

- **Deferral / ordering:** this feature is numbered `05`, after `04-launch`, and is `Blocked by: 04-launch`. It is built last — the site is deployed and verified with the CSS glow first, then the shader is layered on as a progressive enhancement. Because the CSS glow is the fallback, deploying without this feature is a valid, complete state.

## Testing Decisions

- **What a good test is here:** external behavior only. For a purely visual WebGL decoration the only behavior worth asserting is the *decision to run* — given the environment inputs, does the effect initialize or defer? That is captured by the init predicate, a pure function with no DOM or GPU dependency.
- **Module tested:** the init predicate function only. Cover the truth table — reduced-motion set → false regardless of the rest; no WebGL capability → false; off-screen (`isIntersecting` false) → false; all-clear → true. A handful of assertions in one vitest file.
- **Explicitly untested:** the Three.js renderer, shader output, canvas, rAF loop, and pointer handler. These are visual and driven by browser APIs with no meaningful headless assertion; they are verified by eye in the deployed build (consistent with the launch spec's hand-run audit stance).
- **Prior art:** vitest is already a devDependency and `pnpm test` runs `vitest run`. Keep the test framework-light — one `*.test.ts` next to the predicate, plain `assert`/`expect`, no fixtures, mirroring the repo's "no test harness" minimalism.

## Out of Scope

- A WebGPU / compute / fluid-simulation version of the effect (the `tobis` architecture). Explicitly rejected for this decoration; revisit only if a future design genuinely needs GPU compute.
- Any change to the featured card, post list, header, or other hero content — this touches only the background layer of `.blog-hero`.
- A hand-rolled raw-WebGL2 (no-`three`) implementation. Viable and a few KB lighter, but the team already knows `three` from `tobis`; not worth the plumbing. Noted as a possible future trim, not built now.
- Removing the CSS glow. It stays as the fallback.
- Server-side or build-time rendering of the effect.

## Further Notes

- The single most important correctness point, and the one thing `tobis` gets wrong for a blog: rAF does NOT pause when the canvas scrolls out of a *visible* tab — only hidden tabs auto-throttle. Without the IntersectionObserver stop, the effect would burn main-thread/GPU time for the entire reading session after the reader scrolls past the hero. This is a field/INP cost Lighthouse's short lab trace barely sees, so it must be built in deliberately, not assumed.
- Lighthouse impact is front-loaded: shader compile + renderer init are main-thread JS that land in the FCP→TTI window where TBT (30% of the score) is measured, amplified ~4× by the lab's CPU throttling. Not starting the loop until interactive + on-screen keeps this near-invisible to the audit. Full reasoning: research doc §1.
- Verify the `three` chunk is a separate async chunk absent from the initial route JS with `npx next experimental-analyze` (Next 16.1+) or `@next/bundle-analyzer` before considering the feature done.
- The CSS glow already handles `prefers-reduced-motion` (drops the drift animation); the shader must additionally never initialize under reduced-motion, leaving the static CSS glow as the reduced-motion experience.
