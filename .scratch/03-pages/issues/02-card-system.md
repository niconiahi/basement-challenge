# Card system

Status: open
Blocked by: — (content spec complete)

## Goal

The reusable pieces every page composes: `PostCard`, `CategoryChip`, `Button`.

## Values

Geometry: `../../01-foundation/research/layout-measurements.md` (card padding 16→24,
cover height 110→137, grid cell 436 desktop). Type roles per
`../../01-foundation/research/typekit-colors.md` (`text-title` on card titles,
`text-label` chips/dates, `text-mono-label` buttons).

## Tasks

- [ ] `Button` + `.button` class with `.dark` / `.light` / `.grey` modifiers
      (Figma variant names); variants and the house inversion hover
      (black↔white) implemented by reassigning role tokens
      (`--button-background` / `--button-foreground`), never raw values. Buttons
      are text-only — no icon slot exists in the design.
- [ ] `CategoryChip` + `.chip`.
- [ ] `PostCard` + `.post-card`: **one** component for featured and grid
      placement — a container query (`@container`) adapts it; cover-less variant
      styles via `.post-card:not(:has(img))`; cover through `next/image` +
      `composeImageProps` (LQIP blur). Card CTA "READ MORE" /
      "READ FULL BLOG POST" per placement.
- [ ] Whole card is one link target, keyboard-focusable with visible focus.

## Done when

A demo grid of seeded posts (with and without covers, featured and cell sizes)
matches the Figma cards at both breakpoints.
