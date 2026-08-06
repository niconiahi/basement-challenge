import { getImageProps } from "next/image"
import ReactDOM from "react-dom"
import { composeImageProps } from "@/sanity/image"

// Every card morphs into the one /post hero, so they all warm at this
// resolution — kept identical across the eager featured preload and the idle
// grid batch so both fetch the same candidate.
export const HERO_SIZES =
  "(min-width: 1920px) 1372px, calc(65.75vw + 110px)"

// Emit a responsive <link rel="preload"> for a cover at /post hero resolution.
// getImageProps gives the optimizer's src/srcSet; ReactDOM.preload dedupes by
// URL, so preloading the same cover twice (eager + idle) is free.
export function preloadCover(cover: unknown) {
  if (!cover) return
  const { props } = getImageProps({
    ...composeImageProps(cover),
    alt: "",
    sizes: HERO_SIZES,
  })
  ReactDOM.preload(props.src, {
    as: "image",
    imageSrcSet: props.srcSet,
    imageSizes: props.sizes,
  })
}
