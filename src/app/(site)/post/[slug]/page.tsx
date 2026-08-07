import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ViewTransition } from "react"
import { fetchPost, fetchSlugs } from "@/sanity/fetch"
import { composeImageProps } from "@/sanity/image"
import { BackLink } from "./components/BackLink"
import { Introduction } from "./components/Introduction"
import { PostBody } from "./components/PostBody"
import { PrevNextLink } from "./components/PrevNextLink"
import { RelatedPosts } from "./components/RelatedPosts"
// The page shell + body-grid orchestration. Each child component imports its
// own colocated styles; this only carries what the page itself owns. Route-
// scoped (code-splits here, stays in the components layer so utilities win).
import "./styles.css"

export async function generateStaticParams() {
  const slugs = await fetchSlugs()
  return slugs.map((slug) => ({ slug }))
}

// Post metadata from POST_QUERY (deduped against the page's fetch); the OG
// image comes from the sibling opengraph-image.tsx file convention.
export async function generateMetadata({
  params,
}: PageProps<"/post/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const post = await fetchPost(slug)
  if (!post) return {}
  return {
    description: post.summary,
    alternates: { canonical: `/post/${slug}` },
  }
}

// One POST_QUERY fetch carries the whole page: header, body, and the onward
// navigation (prev/next by date and the 3 related posts, both computed in
// GROQ).
export default async function PostPage({
  params,
}: PageProps<"/post/[slug]">) {
  const { slug } = await params
  const post = await fetchPost(slug)
  if (!post) notFound()
  const cover = post.cover
    ? composeImageProps(post.cover)
    : null
  // the opening paragraph renders in the header (the drawn lede column); the
  // article body starts at the next block. Only a text block is pulled up.
  const body = post.body ?? []
  const hasIntro = body[0]?._type === "block"
  const intro = hasIntro ? body.slice(0, 1) : null
  let rest = hasIntro ? body.slice(1) : body
  // the lead body image is the same asset as the cover (already shown as the
  // hero) — drop it so the hero isn't repeated at the top of the article
  const lead = rest[0]
  if (
    lead?._type === "image" &&
    lead.asset?.url &&
    lead.asset.url === post.cover?.asset?.url
  ) {
    rest = rest.slice(1)
  }
  return (
    <main className="post">
      <BackLink />
      <Introduction
        slug={slug}
        title={post.title}
        summary={post.summary}
        date={post.date}
        authors={post.authors}
        categories={post.categories}
        intro={intro}
      />
      {cover && (
        <ViewTransition
          name={`post-${slug}-cover`}
          share="vt-cover"
          default="none"
        >
          <Image
            {...cover}
            alt=""
            className="hero"
            priority
            // the fluid container: clamp(366px, 65.75vw + 110px, 1372px)
            sizes="(min-width: 1920px) 1372px, calc(65.75vw + 110px)"
          />
        </ViewTransition>
      )}
      {rest.length > 0 && <PostBody value={rest} />}
      <PrevNextLink
        prev={post.prev}
        next={post.next}
        text={post.page}
      />
      <RelatedPosts
        posts={post.related}
        text={post.page}
      />
    </main>
  )
}
