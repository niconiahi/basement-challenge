# Card system

Status: done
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

## Comments

Implemented 2026-08-04. Pre-flight confirmed docs against the live file
(buttons 6:12722/7:3715, cards 19:1022/19:1035/19:1008, mobile 155:4364/
158:4408) — no disagreements; the mobile featured/grid card anatomy was
gap-filled into design-system-values.md before building (featured is the same
column card at mobile widths, so the row form is desktop-only; text-block gap
is a clean 8→16). One stray noted: the coverless card title (150:145) uses a
one-off "NewProp/H3" 24/28px style — the typekit roster's 24/110% stays
authoritative. Buttons resolved per IMPLEMENTATION_DECISIONS §2 as `.button`
(Main) + `.button.secondary` (Secondary) with the Figma dark/light/grey
variant names; variants and the black↔white hover inversion are pure
role-token reassignments. The featured slot is a named container
(`@container/featured` utility); placement re-points the card's and the CTA's
role tokens, shows the excerpt, and swaps the CTA label — PostCard itself is
placement-blind. The header CTA's ponytail-marked inline styles were absorbed
into `.button.dark`. No `:not(:has())` rule was needed for the coverless grid
card (flow handles it); the hook is used only to let a coverless featured
card's text column take the full row. Verified on the demo route at 390/1920
against the frames, plus keyboard focus (whole-card link, visible outline)
and hover-inversion probes.

Code-review pass (2026-08-05, medium): seven findings, all fixed pre-commit.
The load-bearing one: `.header .links a` out-specified `.button`, so the CTA
rendered display:block with 8/16 padding — scoped the link rule to
`.header .links li a`. Also: `.button` base now carries dark tokens as
defaults (an unmatched variant combo renders dark, not invisible) and grey is
typed secondary-only; Button drops its clsx-style filter/join for plain
template strings (IMPLEMENTATION_DECISIONS §2); the card CTA carries no
colorway class — placement owns its tokens in post-card.css, killing the
import-order specificity tie; the card h3 `@apply`s text-title/text-heading
instead of re-spelling them; one module-level Intl.DateTimeFormat; sizes
capped at 483px instead of unbounded 30vw. Not changed: chip grey-light-on-
white contrast (drawn + locked), the featured post reappearing in the grid
query (issue 03's surface), and the missing /post route (issue 04).

Found and fixed while verifying: the committed seed's dot-prefixed ids
(`post.*`, `category.*`, `author.*`) made every post a Sanity "path" document,
invisible to the app's tokenless client — the site would have rendered empty
in production. Seed rewritten to dashed ids (`_id` + `_ref`), reimported with
`--replace`, and the 13 invisible dotted documents deleted from the dataset.
