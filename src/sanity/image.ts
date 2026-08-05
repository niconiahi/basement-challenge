import * as v from "valibot"

// Flattens the IMAGE_FRAGMENT result into next/image props. The schema — not a
// structural parameter type — is the contract: every image the site renders is
// a raster with a Sanity-computed lqip, so the parse hard-fails on any
// incomplete asset (SVGs are unsupported) and `placeholder` is always "blur".
// The param is `unknown` because the generated query types keep the asset
// fields nullable; the parse is the narrowing, never a cast at the call site.
const IMAGE_SCHEMA = v.object({
  asset: v.object({
    url: v.pipe(v.string(), v.nonEmpty()),
    metadata: v.object({
      dimensions: v.object({
        width: v.number(),
        height: v.number(),
      }),
      lqip: v.pipe(v.string(), v.nonEmpty()),
    }),
  }),
})

export function composeImageProps(image: unknown) {
  const { asset } = v.parse(IMAGE_SCHEMA, image)
  return {
    src: asset.url,
    width: asset.metadata.dimensions.width,
    height: asset.metadata.dimensions.height,
    blurDataURL: asset.metadata.lqip,
    placeholder: "blur" as const,
  }
}
