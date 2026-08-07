import { getImageProps } from "next/image"
import ReactDOM from "react-dom"
import { composeImageProps } from "@/sanity/image"

export const HERO_SIZES =
  "(min-width: 1920px) 1372px, calc(65.75vw + 110px)"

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
