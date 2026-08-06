# Making the shared-element morph play on browser back/forward (traverse) navigation

## Short answer

Yes, there are options, but the cleanest ones are not available in this stack today, and the only *supported* fix is "upgrade the router to the Navigation API" — which the App Router does not do and which you cannot swap out. React **deliberately** suppresses View Transition animations that originate from the legacy `popstate` event so that back-navigation stays synchronous (scroll/form restoration). This is confirmed both in React's own docs and in the vendored `react-dom` source. So on browser back the morph is skipped by design, not by accident. The realistic options, ranked by cleanliness, are: (1) **accept the limitation / wait for the roadmap** — the fix is a known, tracked gap; (2) a **fragile "second transition during the same popstate" trick** (schedule an extra `startTransition`/`router.refresh()` inside the popstate handler) that provokes React out of its eager-sync path — this reliably produces *a* transition but almost certainly *not* the shared-element morph specifically; and (3) a **fully hand-rolled `document.startViewTransition`** driven off the Navigation API `navigate` event, bypassing React's `<ViewTransition>` entirely for the back case — technically possible per the specs, but it races Next's own synchronous popstate re-render and fights React stamping/clearing `view-transition-name`. The honest recommendation is Option 1 plus, if you must, a scoped experiment with Option 3 for back only. Everything below cites primary sources; claims I could not confirm mechanically are labelled **inferred**.

---

## Important correction to the working assumptions

The task brief assumes the failure is caused by Next wrapping the previously-active `/blog` segment in a hidden `<Activity>` and *revealing* it on back (the `tag === 22` skip in `applyViewTransitionToHostInstancesRecursive`). **That is only true when `cacheComponents` is enabled.** This repo does **not** enable it.

- The `<Activity>` wrap in `layout-router.js` is gated on `process.env.__NEXT_CACHE_COMPONENTS`: the child is only wrapped `if (process.env.__NEXT_CACHE_COMPONENTS)` — `node_modules/next/dist/client/components/layout-router.js:683-689` (confirmed).
- The bfcache depth is likewise gated: `const MAX_BF_CACHE_ENTRIES = process.env.__NEXT_CACHE_COMPONENTS ? 3 : 1;` — `node_modules/next/dist/client/components/bfcache-state-manager.js:13`. With the flag off, only the currently-active tree is retained; there is no hidden previous segment to reveal (confirmed).
- This repo's `next.config.ts` sets only `reactCompiler`, `images`, and `redirects` — there is no `cacheComponents`/`dynamicIO`/`experimental` block (confirmed by reading `/Users/niconiahi/Documents/repos/basement-challenge/next.config.ts`).

So in *this* repo, on browser back, the post segment genuinely **unmounts** and `/blog` genuinely **mounts** — which is exactly the unmount/mount pair that `share` needs. The morph therefore does *not* fail because of the Activity/`tag === 22` skip here. It fails for a different, more fundamental reason: **React makes `popstate`-triggered transitions synchronous ("eager"), and a synchronous commit never takes the async `startViewTransition` path.** (The Activity-reveal skip *is* a real second barrier — it just only bites once you turn `cacheComponents` on.)

### The actual mechanism (confirmed from source)

React reads `window.event` at schedule time. In `processRootScheduleInMicrotask`, if there is a pending transition lane and `shouldAttemptEagerTransition()` returns true, the transition lane is promoted to a **sync** lane:

```js
0 !== currentEventTransitionLane &&
  shouldAttemptEagerTransition() &&
  (syncTransitionLanes = currentEventTransitionLane);
```
— `node_modules/next/dist/compiled/react-dom/cjs/react-dom-client.development.js:20428-20430`

And `shouldAttemptEagerTransition` returns true precisely when the current event is a `popstate` (and only for the first transition scheduled during that one event):

```js
function shouldAttemptEagerTransition() {
  var event = window.event;
  if (event && "popstate" === event.type) {
    if (event === currentPopstateTransitionEvent) return !1;
    currentPopstateTransitionEvent = event;
    return !0;
  }
  currentPopstateTransitionEvent = null;
  return !1;
}
```
— `react-dom-client.development.js:23777-23786`

A sync-lane commit flushes mutation/layout effects directly rather than through `startViewTransition`; the `shouldStartViewTransition ? startViewTransition(...) : (flushMutationEffects(), ...)` branch at `react-dom-client.development.js:19478-19494` only runs the transition on the async path. Next's popstate handler dispatches the traverse inside `startTransition`, feeding exactly this eager path — `node_modules/next/dist/client/components/app-router.js:284-298` (confirmed).

This is the same thing React documents in prose: "If a `startTransition` is started from the legacy popstate event, such as during a 'back'-navigation then it must finish synchronously... Therefore, React will skip animations from popstate and animations won't run for the back button. You can fix this by upgrading your router to use the Navigation API." — <https://react.dev/reference/react/ViewTransition> (troubleshooting / "Building View Transition enabled routers").

One more relevant confirmation for later: `addTransitionType` is only called on programmatic navigation (`dispatchNavigateAction`), never on traverse (`dispatchTraverseAction`) — `node_modules/next/dist/client/components/app-router-instance.js:211-239`. So even the transition *type* is absent on back; but that only affects directional/typed animations, not whether the morph runs.

---

## Option 1 — Accept the limitation / track the roadmap (cleanest; nothing to build)

**How it works.** Do nothing in userland; the morph plays forward and simply does not play on browser back. This matches what React intends today and what Next's own guide says out loud.

**Cleanliness.** Cleanest possible — zero fragile code, no races, survives Next/React upgrades.

**Obstacles / caveats.** There is a genuine documentation contradiction you should be aware of. Next's own view-transitions guide **claims the morph still works on back**: "Browser-initiated back navigations (the back button or swipe gestures) do not carry a transition type, so the directional slide does not play. **The shared element morph from Step 1 still applies if both pages have matching `name` props.**" — `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md:352` (see also `:260` and `:106`). That statement is **contradicted** by React's source, React's own troubleshooting docs, and two open Next issues below. Treat the Next guide sentence as aspirational/incorrect for the current React build; the authoritative behavior is "no animation on popstate." I could not find any config that reconciles them.

This is a **known, tracked gap**, not a misconfiguration:
- `ViewTransitions should work on popstate` — <https://github.com/vercel/next.js/issues/94369> (open; reproduction is literally blog cards → post → back button, avatars fail to animate; reporter notes the popstate handler already uses `startTransition` yet nothing animates).
- `ViewTransition exit animations do not fire when using router.back()` — <https://github.com/vercel/next.js/issues/86881> (open; Next 16.0.7 / React 19.2.0).
- React WG discussion, rickhanlonii: "The ViewTransition API is async, which means if back navigations are animated then we'd never support correct platform back navigations when you used View Transition. Instead, we attempt to do what the browser wants (reveal the last page immediately and synchronously) and if that fails, then we go back to a transition which can animate." — <https://github.com/reactwg/async-react/discussions/5> ("Routers and Transitions").

**Citations:** the five links/paths above.

---

## Option 2 — Provoke a *non-eager* second transition during the same popstate (fragile; wrong animation)

**How it works.** The eager-suppression only fires **once per popstate event**: `shouldAttemptEagerTransition` sets `currentPopstateTransitionEvent = event` and returns `false` for any *subsequent* transition scheduled during the same event (`react-dom-client.development.js:23779-23785`, confirmed). Next's `dispatchTraverseAction` consumes that first, eager (non-animated) transition. If you schedule a **second** transition during the same popstate turn — e.g. a `popstate` listener that calls `startTransition(() => router.refresh())` — that second commit takes the **async** path and *does* run `startViewTransition`. This is the shape of the workaround posted on issue #94369 ("intercept popstate, wrap `router.refresh()` in `startTransition()`").

**Cleanliness.** Fragile and hacky. It depends on an internal ordering detail (`currentPopstateTransitionEvent` de-dup) that is not a public contract and could change in any React canary bump. It also does redundant work (a refresh on top of the traverse).

**Obstacles.**
- **It likely does not produce the shared-element morph.** By the time the second transition runs, the eager traverse has *already* unmounted the post hero and mounted `/blog`. The `share` animation requires the named old element to still exist in the outgoing snapshot to pair with the incoming one (`share` = "a named ViewTransition inside a *deleted* subtree and another with the same name in an *inserted* subtree in the same Transition" — <https://react.dev/reference/react/ViewTransition>). A refresh over an already-swapped tree has no such deletion/insertion pair, so you'd get at most a crossfade/enter of changed content, **not** the card↔hero morph. **(inferred — not verified by running it.)**
- Ordering is timing-sensitive: your listener must run and schedule its transition *within the same event turn* as Next's, before the microtask drains. Registration order relative to Next's own `popstate` listener (`app-router.js:301`) is not guaranteed.
- The issue reporter themselves flag it "can introduce bugs" and say it shouldn't be necessary.

**Citations:** `react-dom-client.development.js:23777-23786` and `:20428-20430`; <https://github.com/vercel/next.js/issues/94369>; `share` semantics at <https://react.dev/reference/react/ViewTransition>.

---

## Option 3 — Hand-rolled `document.startViewTransition` driven by the Navigation API (most powerful, most fragile)

**How it works.** Bypass React's `<ViewTransition>` for the back case entirely. The CSS View Transitions API pairs snapshots **purely by matching `view-transition-name`** in the old vs new DOM, with no framework involvement: elements with the same `view-transition-name` in the old and new states are automatically captured as `::view-transition-old()`/`::view-transition-new()` and animated together (<https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API>; spec: <https://drafts.csswg.org/css-view-transitions-1/>). So in principle you can, on a traverse: stamp `view-transition-name: post-hero` on the outgoing hero and the matching value on the incoming card, then wrap the DOM swap in `document.startViewTransition(cb)`.

The clean way to hook a traverse is the **Navigation API** `navigate` event, which — unlike `popstate` — *is* interceptable for back/forward: "For `traverse` and `reload` navigations, the behavior is similar to `push` and `replace`... the browser delays its scroll restoration logic until the `intercept()` promise fulfills" (<https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/intercept>). You'd check `event.navigationType === "traverse"` and run your view transition inside `intercept({ handler })`. This is exactly the "upgrade your router to the Navigation API" path React points at.

**Cleanliness.** Hacky and high-maintenance, but the most likely to *actually* yield a morph on back. It is self-contained (doesn't depend on React internals) which is a point in its favor over Option 2.

**Obstacles (the reasons this is hard):**
- **Next does not use the Navigation API; it uses patched `history.pushState/replaceState` + `popstate`** (`app-router.js:270-306`, and no `navigation.addEventListener`/`window.navigation` usage anywhere in `next/dist/client` — confirmed by grep; the only `hasUAVisualTransition`/navigation references in the tree are inside the vendored `react-dom`/devtools bundles). So your `navigate`-event handler and Next's `popstate` handler will **both** fire for the same back gesture and both try to re-render. You must ensure Next's synchronous eager traverse doesn't swap the DOM out from under your captured "old" snapshot — a genuine race with no clean coordination point.
- **React stamps and clears `view-transition-name` itself.** `applyViewTransitionName`/`restoreViewTransitionName` add names during a transition and remove them right after (`react-dom-client.development.js:14372-14378`, `14394-14408`). With `default="none"` on the pair (recommended by the Next guide, `view-transitions.md:118`), React keeps names off except during its own transitions. Any name you stamp manually can be clobbered by React's commit, and stamping the *incoming* card requires the card to already be in the DOM at capture time — which on a fresh `/blog` mount it is not until React commits.
- **Interception timing.** `intercept()`'s handler runs and the browser awaits its promise; you must have both snapshots' names present at the synchronous capture boundary of `startViewTransition`, which is awkward when the incoming tree is produced asynchronously by React/Next.
- **`hasUAVisualTransition`** exists to avoid double-animating when the UA already animates back (rickhanlonii references it in the WG discussion, <https://github.com/reactwg/async-react/discussions/5>); you'd want to respect it.
- Note the cross-document `pageswap`/`pagereveal` events (View Transitions Level 2, <https://drafts.csswg.org/css-view-transitions-2/>) are **not** applicable here — this is a same-document SPA transition, so the relevant surface is the Navigation API `navigate` event, not `pageswap`/`pagereveal`.

**Whether it works end-to-end: unconfirmed.** The snapshot-pairing-by-name mechanism is confirmed from the spec/MDN, and traverse interception is confirmed from MDN. But I could **not** confirm from any primary source that you can reliably win the race against Next's synchronous popstate re-render and get React to leave your names in place long enough to capture. **Treat Option 3 as "theoretically supported by the specs, but unverified against Next's router" (inferred).**

**Citations:** <https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API>; <https://drafts.csswg.org/css-view-transitions-1/>; <https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/intercept>; `app-router.js:270-306`; `react-dom-client.development.js:14372-14408`; `view-transitions.md:118`; <https://github.com/reactwg/async-react/discussions/5>.

---

## Option 4 (non-option) — Config/flags to change bfcache/Activity so back *remounts*

**Verdict: not a lever for this bug in this repo.** Because `cacheComponents` is off here, back already remounts (`bfcache-state-manager.js:13`; no `<Activity>` wrap). Remounting is *not* the missing ingredient — the morph still doesn't play, because the popstate eager-sync suppression (Option 1's mechanism) sits upstream of any Activity concern. Turning `cacheComponents` *on* would only *add* the Activity-reveal barrier (`layout-router.js:683`), making things strictly worse for this goal. `useRouterBFCache` is an internal hook with no public toggle (`app-router-instance.js`/`bfcache-state-manager.js`), and there is no `experimental.viewTransition` flag in this Next version (consistent with the task's config-schema grep). **(config absence confirmed; "strictly worse" is inferred.)**

---

## Verdict / recommendation

The blunt truth from primary sources: **React intentionally does not animate `popstate`-driven transitions**, and Next's App Router drives back navigation through `popstate`, so the morph-on-back is a *designed* gap, not a bug you can cleanly toggle off. React's own prescribed fix is "use the Navigation API," and Next hasn't adopted it for this — which is why issues #94369 and #86881 are open and unresolved.

Given that, **Option 1 (accept it, track the roadmap) is the correct default** and the only choice that won't rot on the next canary bump. If a morph-on-back is a hard product requirement, the only path with a real chance of producing the *actual shared-element morph* is **Option 3** (hand-rolled `document.startViewTransition` off the Navigation API `navigate`/`traverse` event, scoped to back only), accepting that it fights Next's popstate re-render and React's name stamping and is unverified end-to-end. **Option 2** is the least effort to make *something* animate on back, but it almost certainly gives you a crossfade rather than the card↔hero morph, so it doesn't really satisfy the requirement. Do **not** reach for `cacheComponents`/bfcache flags — they don't address the upstream popstate suppression and would add a second barrier.

If you want certainty before investing in Option 3, the cheap experiment is to confirm the eager-suppression empirically (log `window.event?.type` in a temporary `popstate` listener during a back nav and confirm the morph is absent), then prototype the Navigation API interception on the `/blog`↔`/post/[slug]` pair alone.

---

*Confidence labels used above: "confirmed" = read directly from the cited source line/spec; "inferred" = reasoned from confirmed facts but not observed running.*

File written: `/Users/niconiahi/Documents/repos/basement-challenge/docs/research/view_transition_back_navigation_morph.md`
