import Image from "next/image"
import {
  PortableText,
  type PortableTextComponents,
} from "next-sanity"
import * as v from "valibot"
import { composeImageProps } from "@/sanity/image"
import type { POST_QUERY_RESULT } from "@/sanity/type.generated"
import "./post-body.css"

// The Studio schema already requires an http(s) href on the link annotation;
// the renderer re-parses it so `href={undefined}` is impossible and invalid
// published data hard-fails instead of degrading to plain text.
const LINK_SCHEMA = v.object({
  href: v.pipe(v.string(), v.url()),
})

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
      <blockquote className="text-semibold-lg">
        {value.quote}
      </blockquote>
      <figcaption className="text-semibold-sm">
        <span>{value.attribution}</span>
        {value.role && (
          <span className="role">{value.role}</span>
        )}
      </figcaption>
    </figure>
  )
}

// The PT → JSX map. Body h2s carry text-semibold-lg (the page h1 owns the
// larger text-post-heading face); links are external by schema, so new-tab anchors with
// rel="noopener"; the two custom objects are the inline image and the
// attributed quote (design-system-values.md §PostBody).
const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="text-semibold-lg">{children}</h2>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const { href } = v.parse(LINK_SCHEMA, value)
      return (
        <a href={href} target="_blank" rel="noopener">
          {children}
        </a>
      )
    },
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
    <section className="prose">
      <PortableText value={value} components={components} />
    </section>
  )
}

// The opening paragraph lives in the header's right column (below the
// summary), not the article body — the drawn header (node 9:710). It's still
// body[0], so it reuses the same PT component map (links, etc.).
export function PostIntro({
  value,
}: {
  value: PostBodyValue
}) {
  return (
    <div className="intro">
      <PortableText value={value} components={components} />
    </div>
  )
}
