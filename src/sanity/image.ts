import * as v from "valibot"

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
