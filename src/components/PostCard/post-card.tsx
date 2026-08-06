import Image from "next/image"
import Link from "next/link"
import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react"
import { CategoryChip } from "@/components/category-chip"
import { shortDate } from "@/lib/date"
import { composeImageProps } from "@/sanity/image"
import type { PostPreview } from "@/sanity/query"

// Compound card: Root (and Body) clone their children to inject `post`, so the
// parts read it without the caller prop-drilling — and without context, which
// keeps this a plain server component. Grid vs featured differ only by which
// parts the caller includes (Summary) and the Action colorway class; the
// container query in post-card.css owns the surface colorway + desktop row form.

// injected by Root/Body — optional on the type so callers write bare parts
// (`<PostCard.Cover />`); each part guards, so a part used outside Root no-ops.
type PartProps = { post?: PostPreview }

// pass `post` to element children; text/nullish children pass through
function inject(children: ReactNode, post: PostPreview) {
  return Children.map(children, (child) =>
    isValidElement(child)
      ? cloneElement(child as ReactElement<PartProps>, {
          post,
        })
      : child,
  )
}

function Root({
  post,
  children,
}: {
  post: PostPreview
  children: ReactNode
}) {
  return (
    <Link href={`/post/${post.slug}`} className="post-card">
      {inject(children, post)}
    </Link>
  )
}

function Body({
  post,
  children,
}: PartProps & { children: ReactNode }) {
  if (!post) return null
  return (
    <div className="body">{inject(children, post)}</div>
  )
}

function Cover({ post }: PartProps) {
  // cover is optional; the CSS reflows on the absent element
  // (:not(:has(.cover))). A present-but-broken asset hard-fails in
  // composeImageProps — only a genuinely absent cover skips.
  if (!post?.cover) return null
  return (
    <Image
      {...composeImageProps(post.cover)}
      alt=""
      className="cover"
      sizes="(min-width: 1024px) 483px, 100vw"
    />
  )
}

function PostDate({ post }: PartProps) {
  if (!post) return null
  return (
    <time dateTime={post.date} className="text-label">
      {shortDate.format(new Date(post.date))}
    </time>
  )
}

function Title({ post }: PartProps) {
  if (!post) return null
  return <h3>{post.title}</h3>
}

function Categories({ post }: PartProps) {
  if (!post?.categories) return null
  return (
    <div className="categories">
      {post.categories.map((category) => (
        <CategoryChip
          key={category.slug}
          category={category}
        />
      ))}
    </div>
  )
}

function Summary({ post }: PartProps) {
  if (!post?.summary) return null
  return <p className="summary text-body">{post.summary}</p>
}

// The card is a link, so the Action is a decorative span (no nested
// interactive). Caller authors the colorway class + label; `.action` pins it.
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
