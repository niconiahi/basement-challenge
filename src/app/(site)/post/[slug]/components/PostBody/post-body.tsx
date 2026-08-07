import Image from "next/image"
import {
  PortableText,
  type PortableTextComponents,
} from "next-sanity"
import * as v from "valibot"
import { composeImageProps } from "@/sanity/image"
import type { POST_QUERY_RESULT } from "@/sanity/type.generated"
import "./post-body.css"

const LINK_SCHEMA = v.object({
  href: v.pipe(v.string(), v.url()),
})

export type PostBodyValue = NonNullable<
  NonNullable<POST_QUERY_RESULT>["body"]
>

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
