# 01 — Strict chrome: metadata singleton hard-fails

**What to build:** The site's title, description, and OG image come exclusively
from the CMS metadata singleton, parsed into non-nullable values before use. A
missing or incomplete singleton (or a Sanity outage) fails the build /
revalidation with a descriptive parse error instead of rendering fallback
literals. The OG image joins title and description as required at the Studio
form. This ticket also lays the shared foundation: the valibot dependency.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

Locked shape (from the grilling — the schema and the parse-then-use fetch):

```ts
// The ogImage sub-shape is type-trusted (spec rule): runtime enforces only
// non-nullness; the innards keep the generated query type and are fully
// parsed by ticket 03's IMAGE_SCHEMA at the composer.
type MetadataOgImage = NonNullable<
  NonNullable<CHROME_QUERY_RESULT["metadata"]>["ogImage"]
>

const METADATA_SCHEMA = v.object({
  title: v.pipe(v.string(), v.nonEmpty()),
  description: v.pipe(v.string(), v.nonEmpty()),
  ogImage: v.custom<MetadataOgImage>((x) => x !== null && typeof x === "object"),
})

export async function fetchChrome() {
  const chrome = await client.fetch(CHROME_QUERY, {}, { next: { tags: [TAG.chrome] } })
  const metadata = v.parse(METADATA_SCHEMA, chrome.metadata)
  return { ...chrome, metadata }
}
```

The layout's `openGraph` ternary survives this ticket and dies in ticket 03
(when the composer stops returning null).

- [ ] valibot installed
- [ ] Chrome fetch parses the metadata singleton into a named variable (parse-then-use shape) and returns non-nullable title/description/ogImage — schema named `METADATA_SCHEMA`, shape as locked above
- [ ] The fetch-level catch, all four fallback literals, and the outage rationale comment are deleted
- [ ] Root layout and the post OG image read `metadata.title` / `metadata.description` with no `?.` or `??`
- [ ] OG image field is required at the Studio form; typegen regenerated
