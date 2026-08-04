# Modeling global content in Sanity for a Next.js site: one settings singleton vs segregated singletons

Research date: 2026-08-04. Question: what is the idiomatic way to model site-wide content (nav bar, footer, page-level hero copy, section headings) in Sanity — a single grab-bag `siteSettings` singleton, or multiple segregated singletons (`navigation`, `footer`, per-page documents like `blogPage`)? Sources are the primary owners of each claim: Sanity's official docs and guides, Sanity's first-party Next.js starter templates (schema source read directly from GitHub), and basement.studio's public production site repo.

## 1. What Sanity officially says

### 1.1 The singleton mechanism itself

Sanity has no schema-level singleton flag in stable use; singletons are a **Studio configuration pattern**, built from three pieces in `sanity.config.ts`. The official v3 guide "Create a Singleton Document Type" (by Corey Ward, on sanity.io) prescribes exactly three APIs working together ([sanity.io/guides/singleton-document](https://www.sanity.io/guides/singleton-document)):

1. **Structure Builder**: render the document directly (not a list) with a hard-coded `documentId`, e.g. `S.document().schemaType('settings').documentId('settings')` — "by putting a string in this method, it will create a document with that ID if it doesn't already exist" ([docs: create a link to a single edit page](https://www.sanity.io/docs/studio/create-a-link-to-a-single-edit-page-in-your-main-document-type-list)).
2. **Template filtering**: filter singleton types out of the global "New document" menu so editors can't create a second instance.
3. **Document actions filtering**: restrict actions to a whitelist like `publish`, `discardChanges`, `restore` — removing `duplicate` and `delete`.

The [Structure Builder cheat sheet](https://www.sanity.io/docs/studio/structure-builder-cheat-sheet) uses `siteSettings` as its running singleton example and adds one refinement: wrap the editor in `S.listItem()` so it renders with a proper icon and list-item height. There is also a community [singleton-management plugin](https://www.sanity.io/plugins/singleton-management) that packages this boilerplate. The important structural point: **the mechanism is per-type and cheap** — nothing in the pattern favors one big singleton; adding a second, third, or ninth singleton is a one-line addition to a `singletonTypes` set plus a structure list item.

### 1.2 Navigation gets its own document — official guidance

The official developer guide [Scalable navigation patterns](https://www.sanity.io/docs/developer-guides/navigation-with-sanity) models navigation as a **dedicated document type**, not a field on settings:

```ts
export const navbar = defineType({
  name: 'navbar',
  title: 'Site Navigation',
  type: 'document',
  ...
})
```

Its stated principle is "**model the content, not the UI**", and it recommends reusable objects: "Objects like `navItem` or `megaMenuColumn` can be reused in footers, mobile navs, or anywhere else you need links." Two further official guides — [Creating a navigation schema](https://www.sanity.io/guides/creating-navigation-schema) and [Navigation as Structured Content](https://www.sanity.io/guides/navigation-as-structured-content) — go the same way: a `navigationMenu`-style document with an `items` array of `navItem` objects, where each item is a **reference to a routable document** (resolving the URL from the referenced document's slug at query time) with an `externalUrl` escape hatch and optional recursive `children`. Modeling nav links as references rather than pasted strings is the consistent official recommendation, because links then survive slug changes.

### 1.3 Page-level singletons are an acknowledged pattern

Sanity's own support answers describe singletons as "perfect for things like your home page, site settings, or an about page" ([sanity.io/answers](https://www.sanity.io/answers/how-to-define-a-singleton-page-in-studio-v--using-sanity-io)) — i.e., per-page singleton documents for unique pages sit squarely inside the documented pattern, alongside (not inside) settings.

## 2. What Sanity's first-party Next.js templates actually do

Schema files read directly from the repos (shallow-cloned 2026-08-04).

### 2.1 `sanity-io/sanity-template-nextjs-clean` — one minimal `settings` singleton

Source: `studio/src/schemaTypes/singletons/settings.tsx` and `studio/src/structure/index.ts` ([repo](https://github.com/sanity-io/sanity-template-nextjs-clean)). The template defines a single `settings` singleton holding only **site title, a rich-text description, and an OG image + metadataBase** — pure site metadata. There is no nav or footer content in the CMS at all: `frontend/app/components/Header.tsx` renders `settings.title` and otherwise hardcodes its links. The structure file filters `settings` out of the type list and mounts it as `S.document().schemaType('settings').documentId('siteSettings')`. So the "clean" template's settings document stays small precisely because it holds nothing but metadata — it never grows into a grab-bag because pages, nav and footer content simply aren't CMS-modeled there.

### 2.2 `sanity-io/template-nextjs-personal-website` — `settings` + per-page singleton, both segregated

Source: `sanity/schemas/singletons/settings.ts`, `sanity/schemas/singletons/home.ts`, `sanity/plugins/settings.tsx` ([repo](https://github.com/sanity-io/template-nextjs-personal-website)). This template has a `singletons/` directory with **two** documents:

- `settings`: `menuItems` (an array of **references** to `home`, `page`, and `project` documents — this is the nav), `footer` (portable text), `ogImage`. Note the nav-links-as-references pattern from the official navigation guides, applied here inside settings.
- `home`: a **page-level singleton** with `title`, `overview` (doubling as meta description and page subheader — i.e., hero copy), and `showcaseProjects` references.

The template ships a reusable `singletonPlugin(types: string[])` plus a `pageStructure(typeDefArray)` structure resolver (in `sanity/plugins/settings.tsx`) explicitly designed to take a **list** of singleton definitions — the infrastructure assumes plural singletons. So Sanity's own more opinionated template already splits "chrome/config" (`settings`) from "page content" (`home`), while still keeping nav+footer inside `settings` because the site is tiny.

### 2.3 `basementstudio/website-2k25` — fully segregated singletons per page + per concern

Source: `sanity/schemas/index.ts`, `sanity/schemas/singletons/*`, `sanity.config.ts` ([repo](https://github.com/basementstudio/website-2k25)). basement.studio's production site is the strongest real-world data point for segregation. Their schema has **nine singletons**, organized by concern:

- **Per-page singletons**: `homepage` (intro title/subtitle blocks = hero copy, section intros like `capabilitiesIntro`, curated reference arrays), `servicesPage` (intro, hero image, ventures, service categories), `peoplePage`, `showcasePage`. Each unique route with editable copy gets its own document; every section heading/intro on that page is a field on that page's singleton.
- **Global-chrome singleton**: `companyInfo` — social URLs (GitHub/Instagram/Twitter/LinkedIn) and newsletter blurb, fetched by both navbar and footer via `fetchCompanyInfo()` in `src/components/layout/sanity.ts`.
- **App-config singletons**: `threeDAssets`, `scenesConfig`, `physicsConfig`, `inspectablesConfig` — even non-editorial configuration is split by concern rather than dumped into one settings document.
- **Collections stay collections**: `post`, `postCategory`, `project`, `person`, etc. are plain document types. Notably there is **no `blogPage` singleton** — but only because their blog index has no editable copy: the `<h1>Blog</h1>` is hardcoded in `src/app/(site)/(canvas)/(content)/blog/hero.tsx`, and the nav/footer **link lists** are hardcoded `LINKS` arrays in `navbar.tsx` / `footer-content.tsx` (routes are developer-owned; only link *destinations* that editors control — socials — come from `companyInfo`).

Their singleton enforcement in `sanity.config.ts` is exactly the Corey Ward three-part pattern: a `singletonTypes` Set, `templates.filter(...)` to hide them from the New-document menu, `singletonActions = new Set(["publish", "discardChanges", "restore"])` action filtering, and a structure function grouping all page singletons under a "Pages" list item, each mounted with `S.document().schemaType(name).documentId(name)`.

## 3. Synthesis: what the ecosystem consensus actually is

Reading the primary sources together, the pattern is consistent and none of it endorses a grab-bag:

1. **Singletons are plural by design.** The official mechanism (guide, cheat sheet, plugin, and the personal-website template's `singletonPlugin(types: string[])`) is built around a *set* of singleton types. Segregation costs one line per document.
2. **Split by editing concern, not by "globalness".** basement splits page copy / company chrome / app config into separate documents; the personal-website template splits page content (`home`) from chrome (`settings`). A document is the unit of publishing, revision history, and Studio navigation — an editor updating blog hero copy should not open the same document as one changing the footer.
3. **`settings` survives only as true site metadata.** In both first-party templates the settings document holds title/description/ogImage-level metadata (plus, in the small personal site, nav+footer). Nothing editorial or page-specific lives there.
4. **Navigation is officially a dedicated document** ([Scalable navigation patterns](https://www.sanity.io/docs/developer-guides/navigation-with-sanity)), with link items modeled as references to routable documents plus an external-URL variant, and `navItem`-style objects shared between navbar and footer.
5. **Per-page singletons are the idiomatic home for hero copy and section headings** (`home`, `homepage`, `servicesPage`, `peoplePage`, `showcasePage` across the sources). Route structure stays in code; the *copy* on unique routes lives in that route's singleton.
6. **Don't CMS what editors don't edit.** basement hardcodes its nav link list and blog `<h1>` because those are developer decisions on their site. Model a field only if an editor should be able to change it without a deploy.

## 4. Recommendation for this project

Our surface: `/blog` index (hero copy + section heading + filter tabs) and `/blog/[slug]` detail, plus a nav bar and a footer. The segregated breakdown, following the sources above:

**Singleton documents** (one Studio entry each, wired with the standard `singletonTypes` set + template filter + action filter, mounted via `S.document().schemaType(t).documentId(t)`):

- **`blogPage`** — hero copy (title + optional subtitle/intro portable text) and the section heading for the post list. This is the `homepage`/`servicesPage`/`home` pattern applied to our one unique route. The filter tabs should *not* be a string array here — derive them from `category` documents (next point), optionally with a `featuredCategories` array of references on `blogPage` if editors need to curate/order the tabs.
- **`navigation`** — the nav bar document (the official guide's `navbar`): an `items` array of a shared `navItem` object = `{ label, internal reference | externalUrl }`, where internal links reference routable documents (e.g. `post`) or carry a route identifier for code-owned routes. Only create this if editors genuinely need to reorder/rename nav entries; if the nav is two fixed routes, basement's answer — hardcode it — is the honest one.
- **`footer`** — footer copy (portable text blurb, copyright line) plus its own `items`/social-links arrays, reusing the same `navItem`/`socialLink` objects as `navigation`. This is basement's `companyInfo` role, named for its UI-agnostic concern.
- **`siteSettings`** *(optional, and strictly metadata)* — site title, meta description, OG image, `metadataBase`, mirroring `sanity-template-nextjs-clean`. If we don't need CMS-driven metadata yet, skip it entirely; do not create it as a landing zone for misc fields.

**Collection documents**: **`post`** (title, slug, excerpt, cover, body, `category` reference, date) and **`category`** (title, slug) — the filter tabs on `/blog` are the list of categories, so a new tab appears by creating a category, not by editing page copy. This mirrors basement's `post` + `postCategory` pair.

**Shared object types** (not documents): `navItem` (label + reference/externalUrl) and, if needed, `socialLink` — defined once, used by both `navigation` and `footer`, per the official "model the content, not the UI" guidance.

What we deliberately do **not** create: a single `settings` grab-bag holding nav + footer + blog copy (rejected; no primary source above endorses it beyond trivially small sites), and a `blogDetailPage` singleton (`/blog/[slug]` has no page-level copy of its own — everything it renders comes from the `post` document).

## Source index

- https://www.sanity.io/guides/singleton-document — official v3 singleton guide (Corey Ward)
- https://www.sanity.io/docs/studio/structure-builder-cheat-sheet — singleton recipes, `siteSettings` example
- https://www.sanity.io/docs/studio/create-a-link-to-a-single-edit-page-in-your-main-document-type-list — `documentId()` singleton doc
- https://www.sanity.io/docs/developer-guides/navigation-with-sanity — dedicated `navbar` document, "model the content, not the UI"
- https://www.sanity.io/guides/creating-navigation-schema and https://www.sanity.io/guides/navigation-as-structured-content — navItem/reference-based nav modeling
- https://www.sanity.io/answers/how-to-define-a-singleton-page-in-studio-v--using-sanity-io — singletons for home/settings/about pages
- https://www.sanity.io/plugins/singleton-management — community plugin packaging the pattern
- https://github.com/sanity-io/sanity-template-nextjs-clean — `studio/src/schemaTypes/singletons/settings.tsx`, `studio/src/structure/index.ts`
- https://github.com/sanity-io/template-nextjs-personal-website — `sanity/schemas/singletons/{settings,home}.ts`, `sanity/plugins/settings.tsx`
- https://github.com/basementstudio/website-2k25 — `sanity/schemas/singletons/*`, `sanity/schemas/index.ts`, `sanity.config.ts`, `src/components/layout/{sanity.ts,navbar.tsx,footer-content.tsx}`, `src/app/(site)/(canvas)/(content)/blog/hero.tsx`
