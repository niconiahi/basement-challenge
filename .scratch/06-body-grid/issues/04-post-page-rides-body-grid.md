# 04 — Post page rides the body grid

**What to build:** The post detail page positions every element directly on the body's
shared tracks, its redundant wrapper gone and its markup renamed to plain,
intention-revealing names with a single `<header>` landmark — rendering pixel-identical
to today. This is the heart of the change: the code now says once what the design says
once.

- The redundant content-wrapper element is deleted and its grid role moves onto `main`,
  which spans `start / end` and re-declares its columns as subgrid, relaying the body's
  tracks to its children (one column on mobile, twelve at desktop — the `start`/`end`
  names carry through either way).
- The structure is renamed to plain names and reduced to a single `<header>` landmark
  (the site chrome only). The post's introduction becomes a `<section>` that subgrids
  one level further. The agreed tree, with spans transcribed verbatim from today's
  shipped CSS (no Figma re-verification), interior spans desktop-only:

  ```
  main.post                  // start / end · subgrid
  ├─ a.back                  // start / end
  ├─ section.introduction    // start / end · subgrid
  │  ├─ h1                    // start / 4
  │  ├─ div.opening          // 7 / 12 · flex column (gap): summary + hoisted first paragraph
  │  └─ div.information       // 7 / end
  ├─ img.hero                // start / end
  ├─ section.prose           // 3 / 11
  ├─ nav.prev-next           // 3 / 11
  └─ section.related         // start / end · subgrid
     ├─ h2                   // start / 3
     └─ div.posts            // 3 / end · flex · fixed cards overflow past end
  ```

  The `opening` `7 / 12` vs `information` `7 / end` asymmetry is intentional (renders
  that way today).
- The opening column keeps both paragraphs — the bold summary and the hoisted opening
  body paragraph — in a flex column, because a single subgrid child must wrap them.
- Related posts becomes a flex row of fixed-width cards on the content span, allowed to
  overflow past the `end` line to reproduce the drawn bleed. It is no longer a grid and
  its name drops the "grid" word. The now-unused shared grid class is deleted.
- The post detail's styles and the introduction's styles move to post-route scope,
  imported at the route, kept inside the components layer (so utilities still win) and
  not re-importing the framework. Today's mobile-only rhythm is preserved verbatim
  (e.g. the opening column's `margin-block-start`, reset to `0` at desktop).

**Blocked by:** 02 — Blog card grid → route scope; 03 — One grid on the body + chrome rides it.

**Status:** ready-for-agent

- [ ] The content-wrapper element is gone; `main.post` holds the grid via subgrid
- [ ] Exactly one `<header>` and one `<main>` landmark on the post page; the introduction is a `<section>`
- [ ] Placements match the tree above; interior spans are desktop-only and the page stacks below the breakpoint
- [ ] The opening column shows both the summary and the hoisted opening paragraph
- [ ] Related posts is a flex row bleeding past the `end` line; the shared grid class is deleted
- [ ] Post detail and introduction styles are post-route-scoped, in the components layer, no framework re-import
- [ ] The post page renders pixel-identical at desktop, at the breakpoint, and on mobile; keyboard-tab shows intact focus outlines
- [ ] TypeScript, Sanity TypeGen, and Biome pass
