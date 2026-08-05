# Spec: Strict data — no implicit defaulting, parse-then-use

Status: ready-for-agent

## Problem Statement

Nullable CMS values ride optional chaining (`?.`) all the way into JSX and get
defaulted (`??`) — or silently dropped — at the last possible moment. A missing
metadata singleton renders literal fallback strings, a missing blog singleton
renders empty headings, a link mark without an href renders a dead anchor. The
reader of any consuming component cannot tell which values are guaranteed and
which are quietly patched, and real data bugs (an unseeded dataset, an
API-written document that bypassed Studio validation) hide behind fallbacks
instead of surfacing.

## Solution

Program for the happy path. All CMS data this site renders is data we control:
the seed provides it, Studio validation guards it at the door, and the runtime
*parses* it — with Valibot — into fully valid, non-nullable values **before**
use. Absence of required data is a bug and hard-fails (throws at
fetch/render/build time); it is never papered over with a fallback literal or
an optional chain. The one nullability that remains is the deliberate,
schema-level kind — and after this feature, there is none left on the rendered
site: covers, OG image, body images, and link hrefs are all required.

The governing pattern (locked during the grilling): compute the valid value
into a named variable first, then use it plainly —

```ts
const metadata = v.parse(METADATA_SCHEMA, chrome.metadata)
return { ...chrome, metadata }
```

## User Stories

1. As a site visitor, I want every page to render the real CMS-authored title and description, so that I never see placeholder fallback copy.
2. As a site visitor, I want the blog index to always show a featured post, so that the hero is never an empty slot.
3. As a site visitor, I want every post card to carry its cover image, so that the grid never degrades to text-only cards.
4. As a site visitor, I want body links to always be working anchors, so that I never click a link that goes nowhere.
5. As a link sharer, I want every shared URL to produce a complete OG card, so that previews never render without an image or title.
6. As a content editor, I want Studio to require the featured post, cover image, OG image, body image assets, and link hrefs at publish time, so that I cannot publish a document the site would reject.
7. As a content editor, I want a publish that somehow bypassed validation to fail the site loudly, so that bad data is discovered immediately rather than silently rendered around.
8. As a developer, I want each fetch to return parsed, non-nullable values, so that consuming components contain no `?.` or `??` on CMS data.
9. As a developer, I want the strictness rules encoded once in Valibot schemas at the parse boundary, so that components never re-check what the boundary already guaranteed.
10. As a developer, I want the generated types to agree with the runtime parses, so that the compiler and the runtime enforce the same contract.
11. As a developer, I want a missing or incomplete singleton to fail the build/revalidation with a descriptive parse error, so that misconfiguration is caught before deploy.
12. As a maintainer, I want the fallback literals and their outage-handling machinery deleted, so that there is a single source of truth for site copy: the CMS.

## Implementation Decisions

All decisions below were locked one-by-one in a grilling session.

- **Hard-fail philosophy.** Required CMS data that is missing or malformed throws. No graceful degradation on the rendered site; the seed dataset is the day-one guarantee that the happy path holds.
- **Valibot is the narrowing mechanism** (new dependency, the project's first validation library). Manual guard clauses are not used for narrowing; `v.parse` throwing its descriptive error *is* the hard-fail. Strictness lives only on fields that must hold; sub-shapes already guaranteed by the generated query types pass through type-trusted rather than re-described (schemas must not drift with the GROQ fragments).
- **Parse-then-use shape.** Each fetch parses into a named variable first; the return statement is pure assembly. No logic buried inside object literals or JSX.
- **Chrome:** the metadata singleton parses strictly (title, description non-empty; OG image now required). The fetch-level catch and all fallback literals are deleted — including the outage rationale comment; an outage now fails builds/revalidations, and Studio being unreachable on this deployment during an outage is accepted (the Sanity dashboard remains the escape hatch).
- **Blog:** `featured` becomes required at the Studio form — a blog with no posts doesn't make sense. The query's `coalesce` to newest-post **stays** as belt-and-suspenders (explicitly decided, against the initial proposal to delete it). Both blog surfaces parse the singleton; headings strict everywhere, featured strict on the index query.
- **Images:** all three image surfaces are strict — post cover, metadata OG image, body image blocks — with Studio-side required/asset validation closing the editor-slip window at the door. The image-props composer becomes a throwing parse returning non-nullable `next/image` props; its Valibot schema replaces the hand-written structural parameter type; every caller's null branch dies. Lqip is **required** (revised in the follow-up grilling, superseding the earlier "adapter survives" decision): Sanity computes lqip for every raster upload, SVGs are not supported (not in the challenge, not normal for blog photos), so the schema demands a non-empty lqip, `placeholder` is always `"blur"`, and the last `??` and its ternary die. An SVG upload is invalid data and fails the build.
- **No `EditableImage`.** Nullability-tolerant rendering for an editing environment is YAGNI: the site fetches with the published perspective and has no draft preview. Revisit only if Presentation/draft mode is added.
- **Link marks:** the body's link annotation already requires an http(s) href in Studio; the renderer parses `{ href }` (string + URL check, mirroring the Studio rule) before rendering the anchor. Invalid published data throws rather than degrading to plain text.
- **Typegen:** the typegen script runs with `--enforce-required-fields`, so regenerating after the schema changes makes the newly required fields non-nullable at compile time; the runtime parses remain the enforcement because Sanity validation is advisory to API writes.
- **Boolean logic is out of the rule's scope.** Guards (`!a || !b` throws) and GROQ's `||`/`coalesce` are not the targeted pattern; the rule targets implicit *defaulting* at point of use.
- **Webhook body: Valibot at the trust boundary too.** The revalidation webhook's `!body?._type` guard becomes a `v.safeParse` against a `WEBHOOK_BODY_SCHEMA` (`_type` non-empty string), replacing `parseBody`'s type-assertion generic. It still answers 400 on failure — external callers get a status code, not a crash — so this is `safeParse`, not the throwing `parse` the singletons use. Decided in a follow-up grilling (2026-08-05) after a re-scan found it as the one unticketed `?.` site.

## Out of Scope

- Draft preview / Presentation mode and any draft-tolerant rendering (`EditableImage`).
- Runtime re-validation of sub-shapes the generated types already guarantee (full image fragment re-description, portable-text block validation).
- The nav link object used by header/footer chrome (already required in Studio; its consumers were not part of the audited pattern).
- A site-URL environment variable / custom domain handling (separate, pre-existing ponytail note).
- Any component-level restructuring beyond deleting the now-dead null branches.

## Further Notes

Origin: a repo-wide `??`/`||` audit (ponytail-audit) followed by a per-case
grilling; the four cases and their locked outcomes map one-to-one onto the
four tickets in `issues/`. The audit's initial recommendations (keep chrome
fallbacks, keep images optional, degrade link marks to plain text) were each
overturned by the owner in favor of uniform strictness — the decisions in this
spec supersede the audit report.

## Appendix: raw audit findings (site inventory)

Every `?.`/`??` site the audit flagged, with the audit's original before/after.
Kept as the work inventory so the next session doesn't re-scan from zero.
Line numbers are as of the audit (2026-08-05) and will drift. **Where an
"after" below conflicts with the locked Implementation Decisions, the
decisions win** — in particular: narrowing is Valibot parses, not manual
guards (`if (!blog) notFound()` → parse throws in the fetch); images are
strict, so the composer's `return null` and every caller null-branch die; link
marks throw instead of degrading to plain text.

| Location | Before | After (audit's original suggestion) |
|---|---|---|
| `src/app/layout.tsx:44` | `const title = metadata?.title ?? "basement blog"` | `const { title } = chrome` — resolved once next to the chrome fetch, non-nullable fields |
| `src/app/layout.tsx:45-47` | `const ogImage = composeImageProps(metadata?.ogImage ?? null)` | `const ogImage = composeImageProps(chrome.ogImage)` — the `?? null` only flattened `undefined` |
| `src/app/layout.tsx:57-58` | `description: metadata?.description ?? "basement blog challenge",` | `description: chrome.description,` |
| `src/app/(site)/post/[slug]/opengraph-image.tsx:81` | `{metadata?.title ?? "basement blog"}` | `{chrome.title}` — fourth copy of the literal gone |
| `src/app/(site)/blog/page.tsx:20` | `<h1>{blog?.heroHeading}</h1>` | narrow once after the fetch, then `<h1>{blog.heroHeading}</h1>` *(superseded: parse in the fetch, not a page guard)* |
| `src/app/(site)/blog/page.tsx:21` | `{blog?.featured && (` | `{blog.featured && (` *(superseded: featured required — conditional dies entirely)* |
| `src/app/(site)/blog/page.tsx:30` | `<h2>{blog?.listHeading}</h2>` | `<h2>{blog.listHeading}</h2>` |
| `src/app/(site)/blog/category/[slug]/page.tsx:42,47` | `<h1>{blog?.heroHeading}</h1>` / `<h2>{blog?.listHeading}</h2>` | same narrowing once, then plain access |
| `src/sanity/image.ts:14` | `const { url, metadata } = image?.asset ?? {}` | guard then plain access *(superseded: throwing Valibot parse, schema replaces the structural param type)* |
| `src/sanity/image.ts:21` | `blurDataURL: metadata?.lqip ?? undefined,` | `blurDataURL: asset.metadata.lqip,` — lqip required in the schema *(revised: no adapter, no surviving `??`)* |
| `src/sanity/image.ts:22-24` | `placeholder: metadata?.lqip ? ("blur" as const) : ("empty" as const),` | `placeholder: "blur" as const,` — always blur, ternary dies *(revised)* |
| `src/components/post-body.tsx:46` | `<a href={value?.href} target="_blank" rel="noopener">` | guard then plain anchor *(superseded: parse `{ href }`, throw on invalid — no plain-text degradation)* |
| `src/app/api/webhook/sanity/route.ts:26` | `if (!body?._type)` guard + `parseBody<{ _type: string }>` generic | `v.safeParse(WEBHOOK_BODY_SCHEMA, body)`, 400 on failure — found in follow-up re-scan, ticket 05 |

Out-of-scope non-findings the audit cleared, so they aren't re-litigated:
the `!projectId || !dataset` guard in the Sanity client (already
compute-then-throw), and the `||` operators inside the GROQ prev/next query
(query-language booleans, not JS defaulting).
