import Image from "next/image"
import {
  PortableText,
  type PortableTextComponents,
} from "next-sanity"
import { composeImageProps } from "@/sanity/image"
import type { POST_QUERY_RESULT } from "@/sanity/type.generated"

export type PostBodyValue = NonNullable<
  NonNullable<POST_QUERY_RESULT>["body"]
>

// PT custom quote object (design-system-values.md §AttributedQuote).
function AttributedQuote({
  value,
}: {
  value: Extract<PostBodyValue[number], { _type: "quote" }>
}) {
  return (
    <figure className="quote">
      <blockquote className="text-heading">
        {value.quote}
      </blockquote>
      <figcaption>
        <span>{value.attribution}</span>
        {value.role && (
          <span className="role">{value.role}</span>
        )}
      </figcaption>
    </figure>
  )
}

// The PT → JSX map. Body h2s carry the 24px title role (the page h1 owns the
// heading role); links are external by schema, so new-tab anchors with
// rel="noopener"; the two custom objects are the inline image and the
// attributed quote (design-system-values.md §PostBody).
const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="text-title">{children}</h2>
    ),
  },
  marks: {
    link: ({ children, value }) => (
      <a href={value?.href} target="_blank" rel="noopener">
        {children}
      </a>
    ),
  },
  types: {
    image: ({
      value,
    }: {
      value: Extract<
        PostBodyValue[number],
        { _type: "image" }
      >
    }) => {
      const image = composeImageProps(value)
      if (!image) return null
      return (
        <Image
          {...image}
          alt=""
          // the article column caps the fluid container at 904px
          sizes="(min-width: 1208px) 904px, calc(65.75vw + 110px)"
        />
      )
    },
    quote: AttributedQuote,
  },
}

export function PostBody({
  value,
}: {
  value: PostBodyValue
}) {
  return (
    <div className="prose">
      <PortableText value={value} components={components} />
    </div>
  )
}
