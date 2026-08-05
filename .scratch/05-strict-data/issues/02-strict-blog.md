# 02 — Strict blog: required featured post

**What to build:** The blog index always renders a featured card. The featured
post becomes required at the Studio form (a blog with no posts doesn't make
sense); the query's coalesce to newest-post stays as belt-and-suspenders. Both
blog surfaces (index and category) parse the blog singleton into a named
variable before use — strict headings everywhere, strict featured on the index
— and drop every optional chain and the conditional featured render.

**Blocked by:** 01 — Strict chrome (valibot in place).

**Status:** ready-for-agent

Locked shape (from the grilling):

```ts
// featured is the POST_CARD_FRAGMENT sub-shape — type-trusted (spec rule):
// runtime enforces only non-nullness, the generated type carries the innards.
type Featured = NonNullable<NonNullable<BLOG_QUERY_RESULT["blog"]>["featured"]>

const BLOG_SCHEMA = v.object({
  heroHeading: v.pipe(v.string(), v.nonEmpty()),
  listHeading: v.pipe(v.string(), v.nonEmpty()),
  featured: v.custom<Featured>((x) => x !== null && typeof x === "object"),
})

// index fetch:    v.parse(BLOG_SCHEMA, result.blog)
// category fetch: v.parse(v.omit(BLOG_SCHEMA, ["featured"]), result.blog)
```

- [ ] Featured post is required at the Studio form, with its description no longer advertising a fallback
- [ ] The query keeps its coalesce to newest-post (explicit decision: belt-and-suspenders, not the design)
- [ ] Blog and category fetches parse the singleton into a named variable (parse-then-use shape); the index schema is named `BLOG_SCHEMA` (locked naming — not `BLOG_INDEX_SCHEMA`); the category fetch parses with `v.omit(BLOG_SCHEMA, ["featured"])` — one source of truth, no second hand-written schema (locked)
- [ ] Index and category pages read headings and featured plainly — no `blog?.`, no conditional featured render
- [ ] Typegen regenerated; compile-time types agree with the parse