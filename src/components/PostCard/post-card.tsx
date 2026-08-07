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

// Compound card: Root (and Body) clone their children to inject `post`, so the
// parts read it without the caller prop-drilling — and without context, which
// keeps this a plain server component. Grid vs featured differ only by which
// parts the caller includes (Summary) and the Action colorway class; the
// container query in post-card.css owns the surface colorway + desktop row form.

// injected by Root/Body — optional on the type so callers write bare parts
// (`<PostCard.Cover />`); each part guards, so a part used outside Root no-ops.
// `morph` (default true) opts a card into shared-element view transitions; the
// grid turns it off for the post that's duplicated as the featured card, since
// two mounted elements can't share a view-transition-name.
type PartProps = { post?: PostPreview; morph?: boolean }

// pass injected props to element children; text/nullish children pass through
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

// wrap a part in a named ViewTransition unless morph is opted out. `share` is a
// non-unique view-transition-class (stable across slugs) that the global
// view-transitions.css targets for per-part stagger/blur; `default="none"` keeps
// each named part quiet on unrelated transitions, morphing only on the real
// card↔post handoff.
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
  // cover is optional; the CSS reflows on the absent element
  // (:not(:has(.cover))). A present-but-broken asset hard-fails in
  // composeImageProps — only a genuinely absent cover skips.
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

// The caller supplies the whole heading (`<h2>{post.title}</h2>`) so the tag
// matches the document outline at the call site — <h2> in the featured slot
// (between the hero <h1> and the list <h2>), <h3> in grid/related.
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

// Only the featured card renders a Summary, so `post-${slug}-summary` is unique
// on the blog page and morphs into the /post lede. From a grid card (no
// summary) it simply appears on /post — default="none" means no enter animation.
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
