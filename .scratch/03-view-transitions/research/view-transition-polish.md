# Polishing the shared-element View Transition (blog card → /post)

Research notes for choreographing the card-breaks-into-page morph. Primary sources
only; each claim is cited with a URL or a repo path.

## TL;DR — recommended approach for THIS app

The morph already works because both trees wrap matching `name`s
(`post-${slug}-cover|title|date|categories`) in React `<ViewTransition>`
(`src/components/PostCard/post-card.tsx`, `src/app/(site)/post/[slug]/page.tsx`,
`src/app/(site)/post/[slug]/components/Introduction/introduction.tsx`). To make it
feel choreographed rather than one flat simultaneous morph, stay in **pure CSS on the
`::view-transition-*` pseudo-elements** — do not reach for GSAP/Motion. The plan:

1. Give each part a **stable `view-transition-class`** so global CSS can target it
   without knowing the per-slug `name`. In React that means the `share` prop:
   `share="vt-cover"` etc., paired with `default="none"` on every named part so they
   only animate on the shared-element morph and stay quiet on unrelated transitions
   (Next.js guide, lines 108–134 of the in-repo guide).
2. **Stagger** the parts with `animation-delay` on each named group
   (`::view-transition-group(.vt-cover|.vt-title|.vt-meta)`) — cover leads, title
   follows, meta/chips last. Per-group delay is confirmed-working behavior
   (Chrome same-document doc; MDN `Using` doc animates `::view-transition-new(figure-caption)`
   with a `0.25s` delay).
3. Soften pixel interpolation with a **blur keyframe on `::view-transition-image-pair`**
   (the exact recipe the Next.js guide ships, lines 120–132).
4. Fix the **cover→hero aspect-ratio squish** (card cover is ~2.4:1 at 110–136px tall,
   hero is `1372/472` ≈ 2.9:1) by pinning `object-fit: cover` on the old/new snapshots
   (Chrome same-document doc, "Handling changes in aspect ratio").
5. Add the two hygiene rules the guide already prescribes: `::view-transition {
   pointer-events: none }` and a `prefers-reduced-motion` kill-switch.

All of this is **greenfield**: `grep -rin view-transition src --include=*.css` returns
nothing, so no pseudo-element rules exist yet. The global entry stylesheet is
`src/styles/app.css` (imported once by `src/app/layout.tsx`), which `@import`s the
per-component CSS. Add a new `src/styles/view-transitions.css` and `@import` it there.
Concrete code is in the last section.

---

## 1. Native View Transitions API + React `<ViewTransition>` surface area

### The pseudo-element tree

Every named element gets its own isolated tree (MDN `Using`, Chrome same-document):

```
::view-transition                          (overlay, above all page content)
└─ ::view-transition-group(name)           (animates position + transform + width + height)
   └─ ::view-transition-image-pair(name)   (wraps old + new; has isolation for blend)
      ├─ ::view-transition-old(name)       (static snapshot of the outgoing element)
      └─ ::view-transition-new(name)       (live snapshot of the incoming element)
```

Both `-old` and `-new` render as **replaced content** (like `<img>`), so they accept
`object-fit`/`object-position` (MDN,
https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using). The
default morph is: the **group** tweens the box from the old rect to the new rect while
the **image-pair** cross-fades old→new inside it.

### Per-element timing / easing

Target the `group` to change duration/easing without fighting the pair hierarchy
(MDN recommends the group specifically):

```css
::view-transition-group(name) { animation-duration: .5s; animation-timing-function: ease-in-out; }
```

You can also drive `-old`/`-new` independently with custom keyframes and their own
`animation` shorthand (MDN `Using`, "Different animations for different elements").

### Staggering parts — per-group `animation-delay` DOES work

Confirmed by two primary sources. MDN's `Using` doc delays the caption's new snapshot:
`::view-transition-new(figure-caption){ animation: 0.25s 0.25s linear both grow-x; }`.
Chrome's same-document doc shows the pattern explicitly:

```css
::view-transition-group(header)  { animation-delay: 0ms;   }
::view-transition-group(content) { animation-delay: 100ms; }
```

Each named group's descendant pseudos inherit the delayed clock, so delaying the group
staggers the whole morph of that part. This is exactly how you get "cover morphs first,
then title, then chips": different `animation-delay` per part class.
(https://developer.chrome.com/docs/web-platform/view-transitions/same-document)

### Blur/opacity mid-morph

Put a filter keyframe on the image-pair. This is the Next.js guide's own recipe
(in-repo `.../docs/01-app/02-guides/view-transitions.md`, lines 120–132):

```css
::view-transition-image-pair(.morph) { animation-name: via-blur; }
@keyframes via-blur { 30% { filter: blur(3px); } }
```

Rationale quoted from the guide: "The blur hides pixel-level interpolation artifacts
during the transition."

### `view-transition-class` and how React's props map to it

`view-transition-class` is a CSS property that stamps one or more **non-unique** classes
onto an element's transition, letting one rule style many named transitions —
`::view-transition-group(.card)` matches every element whose
`view-transition-class: card` (MDN,
https://developer.mozilla.org/en-US/docs/Web/CSS/view-transition-class). It differs from
`view-transition-name`, which must be **unique** and is what actually pairs old/new. This
is the escape hatch for our per-slug names: the `name` stays unique per post, but a
shared class lets one global rule style all covers.

React's `<ViewTransition>` is the declarative front-end for this
(https://react.dev/reference/react/ViewTransition). The trigger props each take
`"auto" | "none" | string | object`, and **the string you pass becomes the
view-transition-class** applied to the pseudo-elements for that trigger:

- **`name`** — the shared-element identity (maps to `view-transition-name`). React
  auto-generates a unique one if omitted; only set it for shared-element morphs.
- **`share`** — animation for the **shared-element** case (a same-named VT exists in both
  the removed and inserted subtree — exactly our card→post morph). `share="vt-cover"`
  ⇒ class `vt-cover` on the pseudos ⇒ target `::view-transition-group(.vt-cover)`.
- **`enter`** — element newly inserted in the transition (no old pair).
- **`exit`** — element removed in the transition (no new pair).
- **`update`** — element persists but mutates/moves.
- **`default`** — fallback for any trigger not explicitly listed. **Critical caveat**
  (React docs, echoed in the Next.js guide line 118): "If `default` is `"none"` then all
  other triggers are turned off unless explicitly listed." So `default="none"` + explicit
  `share="…"` = "only morph on the real shared transition, stay silent otherwise." The
  guide warns: with `default="none"` and **no** `share`, "the pair silently stops
  morphing."

Object form maps transition types → classes, e.g.
`enter={{ 'nav-forward': 'slide-left', default: 'none' }}`, driven by
`addTransitionType` (React docs). React also exposes JS hooks `onEnter/onExit/
onUpdate/onShare(instance, types)` where `instance` carries the live `.old/.new/.group/
.imagePair` pseudo-elements plus `.name`, and you return a cleanup fn — this is the
WAAPI seam if you ever want scripted control (see §2).

### Transition types for forward/back directionality

`transitionTypes` on `<Link>` (and `router.push/replace`) tags a navigation; the page's
`<ViewTransition>` reads it via the object form of `enter`/`exit` to pick a directional
animation (Next.js guide, Step 3, lines 214–321). Under the hood these become
`:active-view-transition-type()` / transition-type args. For our app this is optional:
the card→post morph doesn't need directionality, but tagging the card `Link` with
`transitionTypes={['to-post']}` and `BackLink` with `['to-list']` would let the
non-morphing chrome slide directionally while the shared parts still morph.

---

## 2. GSAP / Motion(Framer) — value vs redundancy

**Honest boundary: for this specific "parts fly apart from a card and reassemble into a
page" effect, CSS on the `::view-transition-*` pseudos is sufficient and is the right
tool.** The scene is a route change producing a matched set of shared-element morphs with
staggered timing and a blur pass — all of which are expressible as `animation-delay` +
keyframes on named groups/pairs (§1). Adding GSAP/Motion here is redundant weight.

Why the libraries are constrained here: view transitions animate **snapshots**, not live
DOM. `::view-transition-old` is a flat static image and `-new` is a snapshot that renders
as replaced content (MDN `Using`). Framer Motion / GSAP normally tween **real DOM/React
props**; they cannot lay hands on the pseudo-element snapshots through their usual
element-targeting APIs. Motion's `layout`/`AnimatePresence` is an *alternative* engine to
the View Transitions API (FLIP on live nodes), not a layer on top of it — using both for
the same morph means two systems fighting over the same elements.

Where scripted JS genuinely wins — and how to reach the pseudos when it does: the API is
imperative-capable. `document.startViewTransition(cb)` returns a `ViewTransition` with
`ready`, `updateCallbackDone`, and `finished` promises (MDN `Using`). After `ready`
resolves the pseudo tree exists, and you can animate a pseudo with **WAAPI** by passing
`pseudoElement: '::view-transition-new(root)'` to `element.animate(...)` — MDN's own
clip-path circular-reveal demo does exactly this. React surfaces the same seam through
`onShare/onEnter(instance, types)`, whose `instance.new/.group/...` you drive with
`.animate()`. Use scripted JS only when you need something CSS can't express:

- Spring/physics easing you can't write as a cubic-bezier, or velocity-aware curves.
- **Interruption / reversal mid-flight** — grab the running WAAPI animation and reverse
  or retarget it (the reason to prefer WAAPI over declarative CSS for gesture-driven,
  cancellable transitions).
- Runtime-computed geometry (e.g. a reveal centered on the click point, like MDN's demo).

None of those apply to a tasteful staggered card→page morph. **Recommendation: skip
GSAP/Motion; if you ever want a spring feel, use WAAPI via the `onShare` cleanup-return
hook rather than adding a library.**

---

## 3. Gotchas (each cited)

**Prefetch / same-commit requirement.** The old/new pair only forms when the destination
renders in the **same commit** as the navigation — i.e. the page is prefetched/cached
(Next.js guide, line 106): "The morph plays when the destination content renders in the
same commit as the navigation, which is the case with prefetched (cached) pages. If the
destination suspends into a fallback first, no pair forms, and the content animates with
its enter animation instead when it arrives." So if `/post/[slug]` suspends to a
`loading.tsx`/`<Suspense>` fallback, the cover won't morph — it'll just enter. Keep the
route prefetchable (default `<Link>` prefetch) and avoid a Suspense boundary between
navigation and the hero, or the morph silently degrades.

**Safari differences.** React's integration uses newer features (transition types and
`view-transition-class`); the Next.js guide notes (lines 46–47): "available in Chromium
125+ and recent Safari and Firefox versions. Some animations may behave differently in
Safari. Without browser support, your application works normally; the transitions do not
animate." Concretely, `view-transition-class` is **Baseline 2025 / Chromium-only** as of
this writing — Firefox and Safari do **not** yet support it (MDN
`view-transition-class`, Browser Compatibility). Implication for us: the `share`-class
approach means our *custom* stagger/blur may not apply in Safari/Firefox even where the
basic cross-document morph does. Mitigation: keep the default morph tasteful on its own,
and treat the class-targeted polish as progressive enhancement. (If you need the polish in
Safari too, fall back to emitting a per-slug `::view-transition-group(post-…-cover)` rule
— but that can't be static CSS for dynamic slugs, so class-based is the pragmatic choice
and Safari just gets the plain morph.)

**Image morph distortion (aspect-ratio / object-fit).** This is a real risk here: the
card cover is `object-fit: cover`, `height: clamp(6.875rem,…,8.5rem)`, `width:100%`
(≈2.0–2.4:1) — `src/components/PostCard/post-card.css` lines 37–42 — while the hero is
`aspect-ratio: 1372/472` (≈2.9:1), `object-fit: cover` —
`src/app/(site)/post/[slug]/styles.css` lines 71–76. The group interpolates the box from
the small wide-ish card rect to the large very-wide hero rect, and by default the old/new
snapshots stretch to fill that changing box, squishing the image. Canonical fix (Chrome
same-document, "Handling changes in aspect ratio"): pin `object-fit` on the snapshots so
they stay cover-cropped as the box animates:

```css
::view-transition-old(.vt-cover),
::view-transition-new(.vt-cover) { height: 100%; object-fit: cover; }
```

Both card and hero already use `object-fit: cover`, so `cover` on both snapshots keeps
the crop consistent and the un-crop reads as a smooth widening rather than a stretch.

**Overlay captures pointer events.** `::view-transition` is an overlay above everything;
during the transition it eats clicks (Next.js guide, lines 355–364; Chrome same-document
§ pointer-events). Fix, verbatim from the guide:

```css
::view-transition { pointer-events: none; }
```

Note the guide's caveat: hit-testing still skips *named* participants for the transition's
duration, so keep transitions short and don't name elements users click rapidly.

**`prefers-reduced-motion`.** React docs: "We recommend always using the
`@media (prefers-reduced-motion)` media query to disable animations or tone them down."
The Next.js guide ships the kill-switch (lines 372–381):

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(*), ::view-transition-new(*), ::view-transition-group(*) {
    animation-duration: 0s !important; animation-delay: 0s !important;
  }
}
```

This makes content swap instantly (the browser's no-support default). A refined version
would keep opacity cross-fades and only drop positional movement.

---

## 4. Reference implementations / write-ups

- **vercel-labs `react-view-transitions-demo`** — the demo the in-repo Next.js guide is
  built from; the single best match for our stack (App Router + React `<ViewTransition>`).
  Demo: https://react-view-transitions-demo.labs.vercel.dev · Code:
  https://github.com/vercel-labs/react-view-transitions-demo · Complete CSS:
  https://github.com/vercel-labs/react-view-transitions-demo/blob/main/src/app/globals.css
  Shows shared-element morph + blur, Suspense reveal, directional slides via
  `transitionTypes`, anchored header, and same-route crossfade.
- **vercel-labs `react-view-transitions` agent skill** — the patterns + CSS recipes +
  troubleshooting distilled for coding agents:
  https://github.com/vercel-labs/agent-skills/tree/main/skills/react-view-transitions
- **Chrome view-transitions demo hub** — canonical native-API demos including
  staggered/shared-element galleries: https://view-transitions.chrome.dev/
- **Chrome same-document guide (Jake Archibald / Chrome team)** — the authoritative
  write-up for the pseudo tree, per-group timing, `view-transition-class` grouping,
  aspect-ratio distortion fix, and WAAPI:
  https://developer.chrome.com/docs/web-platform/view-transitions/same-document
- **Chrome cross-document guide** — MPA morphs without JS (`@view-transition { navigation:
  auto }`), useful mental model for the shared-element mechanics:
  https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- **Bramus Van Damme — "View Transitions" series** on bram.us — deep dives on nested
  groups, class grouping, and gotchas: https://www.bram.us/?s=view+transitions
- **Adam Argyle — web.dev / GUI Challenges** on view transitions, incl. reduced-motion and
  layered choreography (companion to the Chrome demos above).
- **MDN "Using the View Transitions API"** — the primary spec-level reference used
  throughout these notes:
  https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using

---

## 5. Recommended polish recipe for THIS codebase

Copy-pasteable. Two React edits (add `share` + `default="none"` to the paired parts) and
one new global stylesheet. Names stay per-slug; the `share` classes are what the CSS
targets.

### 5a. React prop changes

In `src/components/PostCard/post-card.tsx`, teach the `Morph` helper to also pass a
`share` class, then set one per part. Minimal version — add a `share` prop to `Morph` and
forward it:

```tsx
function Morph({
  enabled, name, share, children,
}: { enabled?: boolean; name: string; share: string; children: ReactElement }) {
  if (enabled === false) return children
  return <ViewTransition name={name} share={share} default="none">{children}</ViewTransition>
}
```

Then per part:

```tsx
// Cover
<Morph enabled={morph} name={`post-${post.slug}-cover`} share="vt-cover"> … </Morph>
// Title
<Morph enabled={morph} name={`post-${post.slug}-title`} share="vt-title"> … </Morph>
// Date
<Morph enabled={morph} name={`post-${post.slug}-date`} share="vt-meta"> … </Morph>
// Categories
<Morph enabled={morph} name={`post-${post.slug}-categories`} share="vt-meta"> … </Morph>
```

Mirror the **same `share` + `default="none"`** on the destination `<ViewTransition>`s so
the classes match on both ends:

- `src/app/(site)/post/[slug]/page.tsx` hero →
  `<ViewTransition name={\`post-${slug}-cover\`} share="vt-cover" default="none">`
- `src/app/(site)/post/[slug]/components/Introduction/introduction.tsx`:
  title → `share="vt-title" default="none"`; date → `share="vt-meta" default="none"`;
  categories → `share="vt-meta" default="none"`.

(Grouping date + chips under one `vt-meta` class means they morph together as the "meta
row"; give them distinct classes instead if you want a third stagger step.)

### 5b. New global stylesheet `src/styles/view-transitions.css`

```css
/* Choreographed card → post shared-element morph.
   Classes come from the React <ViewTransition share="…"> props.
   view-transition-class is Chromium-only (Baseline 2025); Safari/Firefox get the
   plain simultaneous morph, which is fine. */

/* --- 1. Base morph timing (the group tweens the box) --- */
::view-transition-group(.vt-cover),
::view-transition-group(.vt-title),
::view-transition-group(.vt-meta) {
  animation-duration: 420ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); /* easeOutBack-ish */
}

/* --- 2. Stagger: cover leads, title follows, meta last --- */
::view-transition-group(.vt-cover) { animation-delay: 0ms;  }
::view-transition-group(.vt-title) { animation-delay: 70ms; }
::view-transition-group(.vt-meta)  { animation-delay: 140ms; }

/* --- 3. Blur pass hides pixel interpolation during each cross-fade --- */
::view-transition-image-pair(.vt-cover),
::view-transition-image-pair(.vt-title),
::view-transition-image-pair(.vt-meta) {
  animation-name: vt-via-blur;
}
@keyframes vt-via-blur {
  40% { filter: blur(3px); }
}

/* --- 4. Cover aspect-ratio fix: card ~2.2:1 → hero 1372/472. Keep the crop
       consistent so the box widening reads as an un-crop, not a stretch. --- */
::view-transition-old(.vt-cover),
::view-transition-new(.vt-cover) {
  height: 100%;
  object-fit: cover;
}

/* --- 5. Let clicks through the overlay while the transition runs --- */
::view-transition {
  pointer-events: none;
}

/* --- 6. Respect reduced motion: swap instantly --- */
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(*),
  ::view-transition-new(*),
  ::view-transition-group(*) {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
  }
}
```

Wire it in `src/styles/app.css` (alongside the existing component `@import`s):

```css
@import "./view-transitions.css";
```

### Notes / tradeoffs on the recipe

- The stagger delays (0 / 70 / 140ms) are inside a 420ms morph, so nothing feels
  detached — the cover commits first and the text "settles in" after, which is the
  "card decomposes into the page" read you want. Widen the gaps for a more theatrical
  effect; tighten for subtlety.
- Because the delay sits on the **group**, both the box tween and the blur cross-fade of
  that part are delayed together — parts stay internally coherent while offset from each
  other.
- `default="none"` is load-bearing: without it every named part would try to animate on
  unrelated transitions (Next.js guide line 118); with it + explicit `share`, they morph
  only on the real card↔post handoff.
- Safari/Firefox ignore the `.vt-*` class rules today and render the browser-default
  morph — acceptable graceful degradation, no JS fallback needed.
- If you later want directionality on the surrounding chrome, add
  `transitionTypes={['to-post']}` to the card `Link` and drive a slide via the object
  form of `enter`/`exit` on the page wrapper (§1, Next.js guide Step 3) — orthogonal to
  this morph recipe.
