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
import "./styles.css"

export async function generateStaticParams() {
  const slugs = await fetchSlugs()
  return slugs.map((slug) => ({ slug }))
}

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

export default async function PostPage({
  params,
}: PageProps<"/post/[slug]">) {
  const { slug } = await params
  const post = await fetchPost(slug)
  if (!post) notFound()
  const cover = post.cover
    ? composeImageProps(post.cover)
    : null
  const body = post.body ?? []
  const hasIntro = body[0]?._type === "block"
  const intro = hasIntro ? body.slice(0, 1) : null
  let rest = hasIntro ? body.slice(1) : body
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
