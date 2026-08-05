import Image from "next/image"
import Link from "next/link"
import { CategoryChip } from "@/components/category-chip"
import { shortDate } from "@/lib/date"
import { composeImageProps } from "@/sanity/image"
import type { PostPreview } from "@/sanity/query"

// One card for featured and grid placement — .post-card's container query
// adapts it (spec §Implementation Decisions), so this component is
// placement-blind: it always renders the excerpt and both CTA labels and
// lets CSS pick. The whole card is the link target.
export function PostCard({ post }: { post: PostPreview }) {
  // cover is optional; the .post-card CSS reflows on the absent .cover element
  // (:not(:has(.cover))). A present-but-broken asset still hard-fails inside
  // composeImageProps — only a genuinely absent cover skips.
  const cover = post.cover ? composeImageProps(post.cover) : null
  return (
    <Link href={`/post/${post.slug}`} className="post-card">
      {cover && (
        <Image
          {...cover}
          alt=""
          className="cover"
          sizes="(min-width: 1024px) 483px, 100vw"
        />
      )}
      <div className="body">
        <div className="content">
          <time dateTime={post.date} className="text-label">
            {shortDate.format(new Date(post.date))}
          </time>
          <h3>{post.title}</h3>
          {post.categories && (
            <div className="categories">
              {post.categories.map((category) => (
                <CategoryChip
                  key={category.slug}
                  category={category}
                />
              ))}
            </div>
          )}
          {post.excerpt && (
            <p className="excerpt text-body">
              {post.excerpt}
            </p>
          )}
        </div>
        <span className="button secondary cta">
          <span>Read more</span>
          <span>Read full blog post</span>
        </span>
      </div>
    </Link>
  )
}
