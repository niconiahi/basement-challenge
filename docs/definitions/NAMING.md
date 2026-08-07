# Naming

These are the conventions a contributor applies when naming a new thing. They are rules, not inventories — the code itself is the inventory.

## Files and directories

Files are kebab-case and always singular: `post-card.tsx`, `query.ts`, never `queries.ts` or `PostCard.tsx`. Exported component symbols are PascalCase (`export function PostCard`). Directories may be plural (`src/components`, `src/styles`, `src/assets`) — the singular rule applies to files only. Component directories are PascalCase and hold the component file plus its stylesheet (`PostCard/post-card.tsx`, `PostCard/post-card.css`).

Some names are tool-forced and exempt: `route.ts` (Next.js — the directory carries the meaning, named after the caller, so `app/api/webhook/sanity` not `app/api/revalidate`), `sanity.config.ts` and `sanity.cli.ts` at the repo root (Sanity's config discovery), and `type.generated.ts`, whose `.generated` infix marks it machine-owned.

## Queries and fragments

Query constants are SCREAMING_SNAKE with a `_QUERY` suffix, because Sanity TypeGen derives generated type names mechanically: `BLOG_QUERY` emits `BLOG_QUERY_RESULT`, and that generated spelling is the one to import. GROQ fragments are SCREAMING_SNAKE with a `_FRAGMENT` suffix — module-scope compile-time string constants, same as queries, with the suffix alone distinguishing composable projections from page contracts. Fragments take no parameters; they compose by template interpolation at module scope so the final query text stays fixed for TypeGen, and anything dynamic enters as a GROQ parameter (`$slug`) at fetch time. A fragment for a shape earns its name only once two call sites want it — the author projection stays inlined until the author shape grows.

Field lists in queries name fields, not literal projections: slugs always flatten at the query boundary (`"slug": slug.current`) so no component ever sees a `{current}` wrapper.

## Types and helpers

Skinny result types are aliased from the generated types, never hand-written, and named for what the shape is for, not its wire diet: `PostPreview` (the card projection), defined as `NonNullable<BLOG_QUERY_RESULT>["posts"][number]` next to the query that produces it. Helper names describe the action and avoid colliding with library exports: the image-prop flattener is `composeImageProps` because `next/image` already exports a `getImageProps`. Return types of helpers are inferred, not exported.

The fetch layer names one function per surface, `fetch<Surface>`: `fetchBlog`, `fetchPost`, `fetchChrome`, `fetchSlugs`. Cache tags live in a single `TAG` constant there, and valibot schemas guarding singleton payloads are SCREAMING_SNAKE with a `_SCHEMA` suffix.

## CSS

Component classes are kebab-case and mirror the component's file name (`.post-card` for `post-card.tsx`). Modifiers are bare chained classes named after the Figma variants, not semantic ranks: `.button.secondary.dark`. State styles hang off ARIA attributes wherever one exists (`aria-current` styles the active tab); a state class is a last resort. Layout-only components get no component class — utilities cover them.

Type-kit utilities follow `text-<weight>-<size>` in lower-kebab, one utility per Figma type style, with mono styles carrying a `mono-` infix: `text-semibold-xl`, `text-regular-sm`, `text-mono-xs`. Never name a color token after a type role — a `text-<x>` color utility would collide with the kit.

Grid and layout tokens share the `-content` family suffix and live in the Tailwind namespace whose utility they should generate, as `STYLING.md` details. Fluid type primitives are `--fluid-text-<role>`, with `-leading` and `-tracking` companions when the Figma style needs fluid values there too.

## The sanity directory

Each file in `src/sanity/` has one role: `client.ts` the configured next-sanity client, `query.ts` the `_QUERY` constants, `fragment.ts` the fragments, `fetch.ts` the tagged fetch functions (the only place pages fetch from), `image.ts` the image-prop helper, `type.generated.ts` the checked-in TypeGen output, and `schema/` one file per document or object type (`post.ts`, `blog-page.ts`, `link.ts` for the shared `{label, href}` object) with an `index.ts` barrel.

## Environment variables

`NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` are Sanity's conventional names and stay as-is. Secrets are named after what they authenticate, matching the route that consumes them: `SANITY_WEBHOOK_SECRET`, not `SANITY_REVALIDATE_SECRET` — revalidation is the effect, the webhook is the caller.
