# 03 — Strict images: image props are never null

**What to build:** Every rendered image is guaranteed complete. Post cover
images and body image blocks become required with asset-level validation at
the Studio form (the OG image was handled in ticket 01). The image-props
composer becomes a throwing parse whose Valibot schema replaces its
hand-written structural parameter type, returning non-nullable `next/image`
props; every caller's null branch (card cover conditional, body image early
return, layout OG ternary) dies. Lqip is required too (locked, superseding the
earlier adapter decision): SVGs are unsupported, every image is a raster with
a computed lqip, so `placeholder` is always `"blur"` and no `??` survives.

**Blocked by:** 01 — Strict chrome (valibot in place).

**Status:** ready-for-agent

Locked shape (from the grilling — schema replaces the structural param type):

```ts
const IMAGE_SCHEMA = v.object({
  asset: v.object({
    url: v.pipe(v.string(), v.nonEmpty()),
    metadata: v.object({
      dimensions: v.object({ width: v.number(), height: v.number() }),
      lqip: v.pipe(v.string(), v.nonEmpty()),
    }),
  }),
})

export function composeImageProps(image: v.InferInput<typeof IMAGE_SCHEMA>) {
  const { asset } = v.parse(IMAGE_SCHEMA, image)
  return {
    src: asset.url,
    width: asset.metadata.dimensions.width,
    height: asset.metadata.dimensions.height,
    blurDataURL: asset.metadata.lqip,
    placeholder: "blur" as const,
  }
}
```

If the generated caller types (nullable asset fields) don't assign to
`v.InferInput<typeof IMAGE_SCHEMA>`, widen the parameter to `unknown` — the
parse is the contract; never cast at call sites.

- [ ] Cover image and body image blocks are required with asset validation at the Studio form; the "degrades gracefully" description is gone
- [ ] The image-props composer parses strictly and returns non-nullable props; the structural parameter type is replaced by the Valibot schema
- [ ] Card, body, and layout callers render images unconditionally — no null guards remain
- [ ] Typegen regenerated