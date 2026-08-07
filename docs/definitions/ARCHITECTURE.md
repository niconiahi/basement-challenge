# Architecture

This document is the technical handover for the system as a whole: what routes exist, what renders them, and how content moves from the CMS to the visitor. The challenge brief asked for a Figma blog design ("Dev Challenge 2026", [design file](https://www.figma.com/design/pJqx1DfFgQkw4cpPP173rt/Dev-Challenge-2026--Copy-?node-id=0-1)) brought to life with Next.js, TypeScript, Tailwind CSS, and Sanity, deployed to Vercel, with a perfect Lighthouse score and full keyboard navigability. Everything below is in service of that brief.

## Routes

The site has two pages, each with a mobile and a desktop layout drawn in the Figma. `/blog` is the index: hero copy, a featured post card, category filter tabs, and a post grid revealed six cards at a time by a load-more button. `/post/[slug]` is the detail page: back link, title, date, authors, category chips, summary, hero image, rich body, prev/next navigation, and three related posts. The root path `/` is a permanent redirect to `/blog` declared in `next.config.ts` — the design draws no home page, so none was invented.

Category filtering is client state, not routing. The index query already delivers every post in skinny form, so the tabs narrow that in-memory list with a `useState` filter in `BlogList` and re-key the grid; no round-trip, no URL change. The active tab is marked with `aria-current` rather than a state class.

Two more routes serve the machinery rather than the visitor. Sanity Studio is embedded at `/studio` (`app/studio/[[...tool]]`), which means one repo and one Vercel deploy produce all three deliverable links — repo, site, and CMS. The Studio is a client-only route and never touches the blog pages' performance budget. `/api/webhook/sanity` receives publish webhooks, as the data flow section explains.

## Stack

Next.js 16 (App Router) with React 19, TypeScript, Tailwind CSS v4, and Sanity, deployed on Vercel. The React compiler is enabled (`reactCompiler: true`). Runtime validation of CMS content uses valibot. The motion on the site is native CSS/React view transitions (see `VIEW_TRANSITIONS.md`); a GSAP choreography pass was deliberately deferred rather than bolted on — choreography is decided against real DOM, and the shared-element morph carried the "little details" requirement first.

Server components render everything. Client components exist only where interactivity demands them: the filter tabs and load-more grid, the hero glow that tracks the pointer, the scroll restorer, and the Studio.

## Rendering model

Every page is static. Each page makes exactly one GROQ round-trip at build or revalidate time — the query returns the complete tree for that surface, joins included — and there is no client data fetching on first paint. `generateStaticParams` prerenders every post from the slug list. Images go through `next/image` against the Sanity CDN with the default Vercel optimizer, and Geist / Geist Mono are vendored woff2 files loaded with `next/font/local`, so no third-party font or image host ever appears.

All data access goes through `src/sanity/fetch.ts`. Pages never call the Sanity client directly; the fetch layer owns the cache tags and runs valibot parses on the singleton payloads so that a half-filled CMS document fails the build loudly instead of rendering empty chrome.

## Data flow

An editor publishes in the Studio. Sanity fires a signed webhook at `/api/webhook/sanity`, the route handler validates the signature with `SANITY_WEBHOOK_SECRET` (via `parseBody` from `next-sanity/webhook`), maps the changed document type to cache tags, and calls `revalidateTag`. The next request for an affected page serves freshly rendered static HTML from the CDN. Publish-to-live is seconds, with no redeploy, and it happens out of band of user requests — which is how the site is both CMS-editable and Lighthouse-perfect at once.

There are exactly two tags. Everything post-shaped shares the singular tag `post`; the chrome singletons share `chrome`. The mapping lives in the webhook route:

```ts
function tagsFor(type: string): string[] {
  switch (type) {
    case "post":
    case "category":
    case "author":
      return [TAG.post]
    case "blog_page":
      return [TAG.chrome, TAG.post]
    case "post_page":
      return [TAG.post]
    case "header":
    case "footer":
    case "metadata":
      return [TAG.chrome]
    default:
      return []
  }
}
```

The single `post` tag is a deliberate coarseness. Grids, prev/next, and related posts are all computed from the whole post set, so any publish, unpublish, or delete must refresh every place a card or link could dangle — per-document tags cannot give that guarantee, and one stale surgical tag means a link to a page that no longer exists. Revalidation is lazy (one refetch per page on its next visit), so busting all posts costs approximately nothing at blog scale. The `blog_page` singleton revalidates both tags because it carries the featured-post pick.

## Deliberate exclusions

Search, RSS, comments, and author pages are not built because they are not drawn in the design. Draft preview mode is out: the site renders published content only, since webhook revalidation already delivers the edit-publish-live moment, and preview would drag in tokens, draft-mode cookies, and per-query perspective switching for a feature the brief never asks for. A renamed slug 404s at its old URL — inherent to slug-as-URL, accepted.

## Performance and accessibility

The Lighthouse target is met structurally rather than by tuning: static pages, one query per page, zero client fetching, optimized images, self-hosted fonts. Accessibility is a stated priority of the brief: every control is a native focusable element (tabs and load-more are buttons, cards and navigation are links), a global `:focus-visible` outline makes keyboard focus visible everywhere, and every animation on the site collapses to nothing under `prefers-reduced-motion: reduce`.
