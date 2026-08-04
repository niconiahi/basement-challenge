# Blog index + category pages

Status: open
Blocked by: 01, 02

## Goal

`/blog` and `/blog/category/[slug]` complete: hero, featured post, tabs, grid,
load-more.

## Values

Rhythm and section geometry: `../../01-foundation/research/layout-measurements.md`
(vertical-rhythm section, normalized values — dark section heading offset fluid
16→56, etc.). Copy comes from the CMS (`blog` singleton + categories).

## Tasks

- [ ] `/blog` page: one `BLOG_QUERY` fetch (tagged `posts`/`chrome`), hero
      heading, featured `PostCard` (from `blog.featured`, falling back to newest;
      grid still includes it), list heading, `CategoryTabs`, `PostGrid`.
- [ ] `CategoryTabs` — server-rendered links (ALL POSTS + one per category
      document, uppercased); active tab via `aria-current` on `.tabs`.
- [ ] `/blog/category/[slug]` — prerendered per category
      (`generateStaticParams` over `CATEGORY_SLUGS_QUERY`), posts *containing*
      that category.
- [ ] `PostGrid` (client): renders the skinny list, reveals 6 at a time, LOAD
      MORE button inside it, hidden when exhausted. Intrinsic grid
      (`auto-fit` minmax), no layout component class.
- [ ] Above-the-fold images `priority`; `text-wrap: balance` on headings.

## Done when

Index and every category page match the Figma frames at 390/1920, fully
keyboard-navigable, tabs are real navigations, load-more behaves and hides.
