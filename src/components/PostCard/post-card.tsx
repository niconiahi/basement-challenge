import Image from "next/image"
import Link from "next/link"
import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  ViewTransition,
} from "react"
import { CategoryChip } from "@/components/CategoryChip"
import { shortDate } from "@/lib/date"
import { composeImageProps } from "@/sanity/image"
import type { PostPreview } from "@/sanity/query"

type PartProps = { post?: PostPreview; morph?: boolean }

function inject(children: ReactNode, props: PartProps) {
  return Children.map(children, (child) =>
    isValidElement(child)
      ? cloneElement(
          child as ReactElement<PartProps>,
          props,
        )
      : child,
  )
}

function Morph({
  enabled,
  name,
  share,
  children,
}: {
  enabled?: boolean
  name: string
  share: string
  children: ReactElement
}) {
  if (enabled === false) return children
  return (
    <ViewTransition
      name={name}
      share={share}
      default="none"
    >
      {children}
    </ViewTransition>
  )
}

function Root({
  post,
  morph = true,
  children,
}: {
  post: PostPreview
  morph?: boolean
  children: ReactNode
}) {
  return (
    <Link href={`/post/${post.slug}`} className="post-card">
      {inject(children, { post, morph })}
    </Link>
  )
}

function Body({
  post,
  morph,
  children,
}: PartProps & { children: ReactNode }) {
  if (!post) return null
  return (
    <div className="body">
      {inject(children, { post, morph })}
    </div>
  )
}

function Cover({ post, morph }: PartProps) {
  if (!post?.cover) return null
  return (
    <Morph
      enabled={morph}
      name={`post-${post.slug}-cover`}
      share="vt-cover"
    >
      <Image
        {...composeImageProps(post.cover)}
        alt=""
        className="cover"
        sizes="(min-width: 1024px) 483px, 100vw"
      />
    </Morph>
  )
}

function PostDate({ post, morph }: PartProps) {
  if (!post) return null
  return (
    <Morph
      enabled={morph}
      name={`post-${post.slug}-date`}
      share="vt-meta"
    >
      <time
        dateTime={post.date}
        className="text-semibold-xs"
      >
        {shortDate.format(new Date(post.date))}
      </time>
    </Morph>
  )
}

function Title({
  post,
  morph,
  children,
}: PartProps & { children?: ReactNode }) {
  if (!post) return null
  return (
    <Morph
      enabled={morph}
      name={`post-${post.slug}-title`}
      share="vt-title"
    >
      {children as ReactElement}
    </Morph>
  )
}

function Categories({ post, morph }: PartProps) {
  if (!post?.categories) return null
  return (
    <Morph
      enabled={morph}
      name={`post-${post.slug}-categories`}
      share="vt-meta"
    >
      <div className="categories">
        {post.categories.map((category) => (
          <CategoryChip
            key={category.slug}
            category={category}
          />
        ))}
      </div>
    </Morph>
  )
}

function Summary({ post, morph }: PartProps) {
  if (!post?.summary) return null
  return (
    <Morph
      enabled={morph}
      name={`post-${post.slug}-summary`}
      share="vt-summary"
    >
      <p className="summary text-regular-sm">
        {post.summary}
      </p>
    </Morph>
  )
}

function Action({
  className,
  children,
}: {
  className: string
  children: ReactNode
}) {
  return (
    <span className={`${className} action`}>
      {children}
    </span>
  )
}

export const PostCard = {
  Root,
  Cover,
  Body,
  Date: PostDate,
  Title,
  Categories,
  Summary,
  Action,
}
