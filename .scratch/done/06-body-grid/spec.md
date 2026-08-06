# Spec: body grid

Status: done
Labels: ready-for-agent
Locked inputs: the grilling session decision log in `~/.claude/plans/cozy-shimmying-gizmo.md`;
supersedes parts of `docs/IMPLEMENTATION_DECISIONS.md` §3 (layout) and the intrinsic-grid
half of §9, and `docs/NAMING.md` token names. Clamp removal is explicitly deferred (see Out of Scope).

## Problem Statement

The layout is harder to reason about than the design it renders. The designer lays every
page out on one visible 12-column grid, but the code expresses that grid several times over —
a separate grid declaration on the post content wrapper, another on the footer columns, more
via subgrid on the introduction and related rows — and each one re-establishes its own
centering with a repeated `max-width` + `margin-inline: auto` + gutter-padding incantation.
Widths and gutters are scattered, the same idea is spelled differently in each file, and there
is an extra wrapper element whose only job is to hold a grid the body could hold instead. For an
app that is only one or two component layers deep, the layout machinery is disproportionately
heavy, and the mapping from "the grid the designer drew" to "the grid in the code" is not
one-to-one. The developer wants the code to say, once, what the design says once.

## Solution

Declare the 12-column grid a single time, on the document body, and let every element on the
page position itself directly on those shared tracks. The body owns the columns, the cap, the
centering, and the inter-column gap; `main` and the sections that split columns re-enter the same
grid through subgrid rather than defining their own. Children place themselves with two line
names (`start` / `end`) or a numeric span, exactly as the designer thinks about it. One redundant
wrapper disappears, the per-section centering incantations disappear, and the token names are
unified so the grid, its gap, and its cap all read as one family. The rendered result is identical
to the Figma; the mental model collapses to "one grid, everything sits on it."

## User Stories

1. As the developer, I want the 12-column grid declared exactly once, on the body, so that there is a single source of truth for page layout.
2. As the developer, I want every page element to position itself on the body's tracks, so that layout reads the way the design is drawn.
3. As the developer, I want `main` and column-splitting sections to re-use the body grid via subgrid, so that no section re-derives its own tracks.
4. As the developer, I want the body to own the width cap and centering, so that no section repeats a `max-width` + auto-margin + gutter incantation.
5. As the developer, I want the redundant content-wrapper element removed, so that the DOM is one layer shallower and closer to the golden `body > header / main / footer` shape.
6. As the developer, I want only two named grid lines (`start`, `end`) so that placement reads as plain language and numeric spans still work alongside them.
7. As the developer, I want the grid track, its gap, and its width cap to share one naming family, so that the layout variables are obviously related.
8. As the developer, I want the grid declared through Tailwind's native theme namespaces, so that a matching utility is generated for free and the variable name is self-documenting.
9. As the developer, I want the drop of a bespoke grid variable in favour of the framework-native one, so that there is less custom vocabulary to remember.
10. As the developer, I want page-specific styles to live with their route and only shared styles to be global, so that CSS scope follows usage and each route ships only the CSS it needs.
11. As the developer, I want the post detail's structure renamed to plain, intention-revealing names, so that the markup describes what each region is.
12. As a person using assistive technology, I want exactly one `<header>` landmark on the post page (the site chrome), so that landmark navigation is unambiguous.
13. As a visitor, I want the post's opening column to keep both the summary and the hoisted opening paragraph, so that the page still matches the design.
14. As a visitor, I want the related-posts row to keep its intended overflow-past-the-edge bleed, so that the drawn effect survives the refactor.
15. As a visitor on any device, I want the page to render pixel-identical to today, so that the refactor is invisible to me.
16. As a Sanity editor, I want the embedded Studio route untouched by the site grid, so that the CMS UI keeps its own full-screen layout.
17. As a visitor of the blog index, I want its card grid to keep working, so that only the post page's container changes, not the listing.
18. As the developer, I want the cascade order preserved when styles move to route scope, so that utilities still win over component classes.
19. As the developer, I want the change to overturn and re-lock the affected design-system decisions in the docs, so that the record stays honest.
20. As the developer, I want clamp removal explicitly deferred, so that this change stays a self-contained layout simplification.

## Implementation Decisions

- **One grid, on the body, unconditional by route.** The grid is declared a single time on the
  document body and is never route-guarded (no `:has()`). The Sanity Studio route is unaffected
  because the site's stylesheet is code-split per route and is not loaded on a direct visit to
  Studio; the only theoretical leak (client-side navigation into Studio, which does not tear down
  stylesheets) does not occur because there is no in-app link into Studio.

- **Mobile-first: the track count collapses at the sole `lg` breakpoint.** The body grid exists at
  every width, but the *track template* is a single column below `64rem` and the twelve columns at or
  above it. The base rule owns the mobile single column plus the edge inset; the `lg` media query is
  the only desktop enhancement — it swaps in the twelve tracks, the width cap, the inter-column gap,
  and centering, and zeroes the inset (so inset and cap never coexist). Below `lg` the page is a plain
  single-column stack; "one grid, everything sits on it" is therefore a *desktop* truth. This is the
  exact rule agreed during grilling:

  ```css
  body {
    display: grid;
    box-sizing: content-box;
    grid-template-columns: [start] 1fr [end];       /* mobile: one column */
    padding-inline: var(--spacing-inset);           /* mobile edge inset */
  }
  @variant desktop {
    body {
      grid-template-columns: var(--grid-template-columns-content); /* [start] repeat(12,minmax(0,1fr)) [end] */
      max-width: var(--container-content);          /* 1372 cap */
      column-gap: var(--gap-content);               /* inter-column gap */
      padding-inline: 0;                            /* cap+center replaces the inset */
      margin-inline: auto;                          /* center once capped */
    }
  }
  ```

  The breakpoint is named — `@variant desktop`, Tailwind v4's native way to reuse a breakpoint inside
  raw CSS (it reads the `--breakpoint-desktop` theme token and expands to `@media (width >= 64rem)`).
  There is no browser-native named-breakpoint mechanism: `@custom-media` is spec-only and unshipped, and
  `var()` is invalid inside a media condition — so the framework variant is the right tool, and it adds
  no dependency.

  Consequence, accepted on purpose: below the 1372 cap at desktop (the ~1024–1372 laptop band) content
  goes edge-to-edge rather than keeping today's ~19–24px gutter. Above the cap (capped, centred) and on
  mobile (inset) the render is identical to today; only that desktop sub-cap band changes. The
  `box-sizing: content-box` line is inert in this arrangement (inset and cap never overlap) and is safe
  to drop.

- **Only two named lines.** The track names exactly two lines, `start` and `end`, and they bracket
  *both* templates — the single mobile column and the twelve desktop columns — so `grid-column: start /
  end` means "full width" at either width and `subgrid` relays the names one column deep or twelve.
  Numeric lines remain available for interior spans.

- **Native Tailwind namespaces for the grid family.** The track lives in the native
  `--grid-template-columns-*` theme namespace (verified: the `grid-cols-*` utility reads that
  namespace), and the inter-column gap lives in the native `--gap-*` namespace (verified: gap
  utilities read `--gap` then `--spacing`). Both are suffixed `-content` to match the existing width
  cap, so the whole main-grid family reads as one: the track, the gap, and the cap. This replaces the
  bespoke grid variable and yields matching utilities for free.

- **One named breakpoint, `desktop`.** The app has a single breakpoint (the desktop frame). It is
  registered in the native `--breakpoint-*` theme namespace as `--breakpoint-desktop: 64rem`, and the
  default Tailwind scale is cleared (`--breakpoint-*: initial`) because no `sm:`/`md:`/`lg:`/`xl:`
  utilities or variants are used anywhere — the app genuinely has one breakpoint, so it carries one
  name. Every width-conditional rule uses `@variant desktop { … }`. This unifies the two existing
  `@variant lg` blocks (header, footer) and the raw `@media (width >= 64rem)` blocks (post,
  introduction) onto one self-documenting name and yields a free `desktop:` variant.

- **Token renames.** The bespoke grid-track variable is replaced by the namespaced track variable.
  The inter-column gap variable is renamed into the gap namespace. The edge-inset variable is renamed
  to name its role (an inset from the viewport edge) while staying in the spacing namespace so its
  padding utilities keep generating. The separate article-measure width variable is removed entirely —
  the article's eight-column measure is expressed as a column span on the grid, not as a fixed width.

- **Subgrid relays the tracks; interior placements are desktop-only.** `main` spans the full content
  width and re-declares its columns as subgrid, passing the body's tracks to its children (one column
  below `lg`, twelve at/above it — the `start`/`end` names carry through either way). The two sections
  that split columns (the introduction and the related-posts row) subgrid one level further. This is
  the "one or two layers" depth the app actually has. Every child defaults to `grid-column: start / end`
  (full width), and the *interior* spans below live inside `@variant desktop { … }`; below that
  breakpoint there is a single column and nothing interior to attach to, so the page stacks. Today's
  mobile-only rhythm is preserved verbatim (e.g. the opening column's `margin-block-start`, reset to
  `0` at `desktop`).

- **DOM structure and placement.** The redundant content-wrapper element is deleted and its grid role
  moves onto `main`. The post detail is renamed to intention-revealing, plain names, and reduced to a
  single `<header>` landmark (the site chrome); the post's introduction becomes a `<section>`. This
  tree encodes the agreed structure and desktop (`@variant desktop`) placements. The spans are
  transcribed verbatim from the current shipped CSS and trusted as-is — no Figma re-verification. The
  `opening` `7/12` vs `information` `7/end` asymmetry is intentional (it renders that way today):

  ```
  body                          // 12-col grid · capped · centered
  ├─ header.header              // start / end
  ├─ main.post                  // start / end · subgrid
  │  ├─ a.back                  // start / end
  │  ├─ section.introduction    // start / end · subgrid
  │  │  ├─ h1                    // start / 4
  │  │  ├─ div.opening           // 7 / 12 · flex column (gap)
  │  │  │  ├─ p.summary          //   the bold lede
  │  │  │  └─ p.first            //   the hoisted opening paragraph
  │  │  └─ div.information       // 7 / end
  │  ├─ img.hero                // start / end
  │  ├─ section.prose           // 3 / 11
  │  ├─ nav.prev-next           // 3 / 11
  │  └─ section.related         // start / end · subgrid
  │     ├─ h2                   // start / 3
  │     └─ div.posts            // 3 / end · flex · fixed cards overflow past end
  └─ footer.footer             // start / end
  ```

- **The opening column keeps both paragraphs.** The introduction's opening column is a flex-column
  container holding the bold summary and the hoisted opening body paragraph, because the design shows
  both and a single subgrid child must wrap them. The opening-paragraph hoist is kept (design is the
  driver).

- **Related posts is a flex row, not a grid.** The related-posts card container is a flex row of
  fixed-width cards placed on the content span and allowed to overflow past the end line, reproducing
  the drawn bleed. It is no longer a grid, and its name drops the "grid" word accordingly.

- **CSS scope follows usage.** Page-specific styles colocate with their route and are imported there,
  so per-route code-splitting ships them only where used. The global stylesheet is reserved for styles
  shared across pages: the theme, typography, the chrome (header, footer), the shared atoms (button,
  chip), and the post card — which renders on both the blog index and the post page's related row.
  The post detail's styles and the introduction's styles become post-route styles. The blog index's
  styles, including its own auto-fit card grid, become blog-route styles. This dissolves the shared
  grid-class tension: the card stays global, while the two card containers become page-scoped — a flex
  row on the post page, an auto-fit grid on the blog index.

- **Cascade order preserved.** Every route-scoped stylesheet keeps its rules inside the components
  layer so that, after moving out of the global entry, utilities still win over component classes.
  Route-scoped files do not re-import the framework; the layer order is established once by the global
  entry that loads on every route.

## Testing Decisions

- **What a good check is here:** this is a pure markup/CSS refactor whose contract is "the rendered
  pages look and behave exactly as before, with a simpler structure underneath." The only meaningful
  verification is external and visual — the rendered routes — not assertions about which element holds
  the grid. Testing implementation details (which selector declares `display: grid`) would fossilise
  the very thing this change is free to move.
- **Harness:** none. Consistent with the locked no-test-harness decision (#14): TypeScript, Sanity
  TypeGen, and Biome remain the automated floor. The developer verifies the rendered result by hand
  ("I check it all").
- **Manual verification (developer-run):** the post route at the desktop, the single breakpoint, and
  the mobile frame — confirming the content is capped and centred, the title/opening/information
  placements match, the article and prev/next sit on the article measure, and the related row bleeds
  past the edge as drawn; the Studio route unaffected; the blog index card grid intact; keyboard-tab
  showing a single `<main>` and single `<header>` landmark with focus outlines intact.
- **Prior art:** the project's existing manual-audit practice (hand-run Lighthouse and keyboard-only
  passes) described in the design-system decisions; there is no automated UI test to mirror.

## Out of Scope

- **Clamp removal.** The original request's second pillar — replacing the fluid `clamp()` tokens with
  the plain Figma values — is deliberately not part of this change. It is a separable effort and is
  captured as a next step in Further Notes.
- **Deleting the fluid-sizing documentation.** The doc describing the clamp system stays until clamp is
  actually removed.
- **Blog index redesign.** The blog index changes only insofar as its card grid becomes a route-scoped
  style; its layout and behaviour are otherwise untouched.
- **Any visual/design change.** The rendered output must match today's; this is structure and naming
  only.
- **Introducing a test harness.** No browser or snapshot testing is added.

## Further Notes

- **Docs to re-lock.** This overturns locked design-system decisions — the per-section/intrinsic-grid
  layout approach and the layout half of the responsive strategy — and renames tokens the naming doc
  records. Update and re-lock the implementation-decisions log with the single-body-grid decision, and
  update the naming doc to the new token family. Keep the fluid-sizing doc until clamp is gone.
- **Clamp-removal follow-up (next spec).** There are ~35 clamp uses (~10 type, ~20 vertical rhythm,
  ~4 sizing). Clamp today interpolates between the two Figma frames; removing it means snapping at the
  sole `lg` breakpoint instead of sliding. Candidate strategies, to be decided then: a mixed approach
  (single value where the two frames are equal or nearly so, two values swapped at `lg` where the
  design genuinely differs, keeping `rem` in type for zoom safety) — recommended; strictly two values
  at `lg` for every token; or a single frame throughout. The inline container-width clamp on the hero
  image should be revisited as part of that work.
- **Edge inset below the cap.** The body rule as locked has no edge padding; below the cap the columns
  reach the viewport edges. If edge breathing room is wanted at narrow widths, the renamed inset token
  is the intended knob — flagged for the build, not decided here.
