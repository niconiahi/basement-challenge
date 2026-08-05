// Flattens the IMAGE_FRAGMENT result into next/image props.
// Structural parameter type so every query's inline image shape fits.
export function composeImageProps(
  image: {
    asset: {
      url: string | null
      metadata: {
        dimensions: { width: number; height: number } | null
        lqip: string | null
      } | null
    } | null
  } | null,
) {
  const { url, metadata } = image?.asset ?? {}
  const dimensions = metadata?.dimensions
  if (!url || !dimensions) return null
  return {
    src: url,
    width: dimensions.width,
    height: dimensions.height,
    blurDataURL: metadata?.lqip ?? undefined,
    placeholder: metadata?.lqip
      ? ("blur" as const)
      : ("empty" as const),
  }
}
