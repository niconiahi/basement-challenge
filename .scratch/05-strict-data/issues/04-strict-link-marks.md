# 04 — Strict link marks: body links always resolve

**What to build:** A body link mark always renders a real anchor. The renderer
parses the mark's href (string + URL check, mirroring the Studio rule that
already requires an http(s) href) into a named variable before rendering, so
`href={undefined}` is impossible. Invalid published data throws rather than
degrading to plain text — same hard-fail philosophy as the singletons.

**Blocked by:** 01 — Strict chrome (valibot in place).

**Status:** ready-for-agent

Locked shape (from the grilling):

```tsx
const LINK_SCHEMA = v.object({
  href: v.pipe(v.string(), v.url()),
})

    link: ({ children, value }) => {
      const { href } = v.parse(LINK_SCHEMA, value)
      return (
        <a href={href} target="_blank" rel="noopener">
          {children}
        </a>
      )
    },
```

- [ ] The link mark renderer parses `{ href }` before use (parse-then-use shape); the anchor renders the parsed value plainly
- [ ] A mark without an href, or with a non-URL href, throws — no plain-text degradation