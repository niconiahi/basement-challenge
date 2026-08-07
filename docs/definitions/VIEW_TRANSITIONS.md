# View transitions

Clicking a blog card morphs it into the post page: the cover grows into the hero, the title, summary, date, and category chips travel to their new positions. The morph is built on React's `<ViewTransition>` component — a React 19 canary API, worth naming as the least-stable dependency in the repo — which drives the browser's native View Transition machinery from the React tree. No animation library is involved; the choreography is pure CSS.

## Mechanism and pairing

`<ViewTransition>` pairs elements across a navigation by `name`: when an element with a given name unmounts on the old page and another with the same name mounts on the new one, the browser captures both and animates between them. Names here are per-post (`post-${slug}-cover`, `-title`, `-summary`, `-date`, `-categories`) so only the clicked card pairs, and every wrapper sets `default="none"` so an element whose partner is absent does nothing instead of playing a default crossfade.

The `share` prop assigns each pair a view-transition class, which is what the CSS targets — five names collapse onto four classes, because date and categories both ride `vt-meta`:

The cover (`vt-cover`) pairs the card image with the post hero. The title (`vt-title`) pairs the card heading with the post `<h1>`. The summary (`vt-summary`) pairs the card excerpt with the post's opening paragraph. The date and the category chips (`vt-meta`) pair with the byline and chip row in the post's information block.

On the card side, `PostCard` is a compound component and each part wraps itself in a small `Morph` helper that applies the `ViewTransition` wrapper, so any card instance participates automatically; a `morph` prop can opt a rendering out. On the post side, the counterparts live in `Introduction` and on the hero image in the page itself.

## Choreography

All timing lives in `src/styles/view-transitions.css`, and every value in it is a decision, so it is worth reading whole:

```css
::view-transition-group(.vt-cover),
::view-transition-group(.vt-title),
::view-transition-group(.vt-summary),
::view-transition-group(.vt-meta) {
  animation-duration: 420ms;
  animation-timing-function: cubic-bezier(0.34, 1.4, 0.64, 1);
}

::view-transition-image-pair(.vt-cover),
::view-transition-image-pair(.vt-title),
::view-transition-image-pair(.vt-summary),
::view-transition-image-pair(.vt-meta) {
  animation-name: vt-via-blur;
  animation-duration: 420ms;
  animation-fill-mode: both;
}
@keyframes vt-via-blur {
  40% {
    filter: blur(3px);
  }
}

::view-transition-group(.vt-summary),
::view-transition-image-pair(.vt-summary),
::view-transition-old(.vt-summary),
::view-transition-new(.vt-summary) {
  animation-delay: 55ms;
  animation-fill-mode: both;
}
::view-transition-group(.vt-title),
::view-transition-image-pair(.vt-title),
::view-transition-old(.vt-title),
::view-transition-new(.vt-title) {
  animation-delay: 110ms;
  animation-fill-mode: both;
}
::view-transition-group(.vt-meta),
::view-transition-image-pair(.vt-meta),
::view-transition-old(.vt-meta),
::view-transition-new(.vt-meta) {
  animation-delay: 165ms;
  animation-fill-mode: both;
}

::view-transition-old(.vt-cover),
::view-transition-new(.vt-cover) {
  height: 100%;
  object-fit: cover;
}

::view-transition-old(.vt-cover) {
  animation-duration: 0s;
  animation-delay: 0s;
}

::view-transition {
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(*),
  ::view-transition-new(*),
  ::view-transition-group(*) {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
  }
}
```

Every group runs 420ms on an overshooting bezier (the 1.4 second control point carries the settle past the target and back — the springy landing). The image pairs blur to 3px at the 40% mark and back, so the halfway state reads as motion rather than two images fighting. The parts leave in a cascade: cover immediately, summary at 55ms, title at 110ms, meta at 165ms — the card peels apart rather than translating as one rigid block. The old cover snapshot gets zero duration so only the incoming image is visible while the group moves, avoiding a double-exposure on the largest element, and `object-fit: cover` keeps both snapshots filling the morphing group box. The whole overlay drops `pointer-events` so a mid-transition click is not swallowed by the snapshot layer.

Two supporting components make the morph feel instant. `PreloadCovers` on the index preloads every card cover at hero `sizes` via `ReactDOM.preload`, so the exact hero-resolution image is already in cache when a card is clicked and the morph lands on pixels, not a loading blur; the page also preloads the featured cover during render. `BlogScroll` saves the index scroll position in a module-level variable and restores it on remount, so returning to the blog puts the visitor back where they left.

## Back navigation

The morph plays forward only. On browser back or forward, React deliberately makes `popstate`-triggered transitions synchronous so scroll and form restoration stay intact, and a synchronous commit never takes the `startViewTransition` path — the animation is skipped by design, not by accident. This was investigated to the bottom (`docs/research/view_transition_back_navigation_morph.md`, with React source citations): the supported fix is a router built on the Navigation API, which the App Router does not use today, and the workarounds are races against the router. The limitation is accepted; back is an instant swap, softened by the scroll restoration above.

## Degradation

Under `prefers-reduced-motion: reduce`, the final block zeroes every duration and delay, collapsing the transition to an immediate swap. In browsers without View Transition support, or React trees without the canary API, navigation is simply a plain route change — the wrappers render nothing extra and nothing breaks. The morph is progressive enhancement end to end.
