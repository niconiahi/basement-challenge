# 02 — Blog index card grid → route scope

**What to build:** The blog index's own card grid becomes a blog-route style instead
of sharing the global grid class, and the article-measure width token disappears in
favour of expressing that measure the same way the rest of the app will — so the
listing renders exactly as today while shipping its layout only where it's used.

- The blog listing's auto-fit card grid stops using the shared global grid class and
  moves into a blog-route-scoped stylesheet, imported at the blog route. It stays
  inside the components layer so utilities still win over its classes, and it does not
  re-import the framework.
- The `PostCard` atom stays global (it renders on both the index and the post page's
  related row). Only the container moves.
- `--container-prose` (the bespoke article-measure width) is removed entirely. The
  blog hero's featured slot, its only consumer today, is re-expressed to align with
  the grid pattern rather than a fixed measure token.
- After this, the shared grid class has a single remaining consumer (the post page's
  related row), so ticket 04 can retire it cleanly.

**Blocked by:** 01 — Token family + the `desktop` breakpoint.

**Status:** done

- [ ] The blog index's card grid lives in a blog-route-scoped stylesheet imported at the route, inside the components layer, with no framework re-import
- [ ] `--container-prose` is gone from the theme and has no remaining references
- [ ] The featured slot renders at its today width without the removed token
- [ ] The blog index renders pixel-identical to before (card grid, featured slot, tabs, hero)
- [ ] The global shared grid class is now used only by the post page's related row
- [ ] TypeScript, Sanity TypeGen, and Biome pass
