# 05 — Re-lock the affected docs

**What to build:** The design-system record is made honest again: the decisions this
change overturns are overturned and re-locked to the single-body-grid reality, and the
naming doc reflects the new token family — so the docs describe the code that now ships.

- `IMPLEMENTATION_DECISIONS.md` §3 (layout) and the intrinsic-grid half of §9
  (responsive strategy) are overturned and re-locked with the single-body-grid decision:
  one grid on the body, subgrid relaying the tracks, the sole `desktop` breakpoint, and
  the accepted full-bleed-chrome consequence above the cap.
- `NAMING.md` is updated to the new token family: the namespaced grid track, the gap in
  the gap namespace, the renamed edge inset, the dropped bespoke grid variable, and the
  removed article-measure width variable.
- The fluid-sizing documentation stays untouched — clamp removal remains out of scope
  and its doc lives until clamp is actually removed.

**Blocked by:** 03 — One grid on the body + chrome rides it; 04 — Post page rides the body grid.

**Status:** ready-for-agent

- [ ] `IMPLEMENTATION_DECISIONS.md` §3 and the intrinsic-grid half of §9 are re-locked to the single-body-grid decision
- [ ] `NAMING.md` reflects the new token family (namespaced track + gap, renamed inset, dropped grid + article-measure variables)
- [ ] The fluid-sizing doc is left in place
- [ ] The docs match what the code actually ships after tickets 01–04
