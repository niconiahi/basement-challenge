"use client"

import { useState } from "react"
import { PostCard } from "@/components/PostCard"
import type { PostPreview } from "@/sanity/query"
import "./post-grid.css"

const PAGE_SIZE = 6

// The only client surface: reveal six cards per LOAD MORE click, button gone
// when the list is exhausted. The grid itself is intrinsic (auto-fit minmax
// in this component's post-grid.css) — no layout component class.
export function PostGrid({
  posts,
  featuredSlug,
}: {
  posts: PostPreview[]
  // the featured card above owns the morph for this post; its grid twin opts
  // out so the two don't collide on the same view-transition-name
  featuredSlug: string
}) {
  const [visible, setVisible] = useState(PAGE_SIZE)
  return (
    <div className="blog-grid">
      <ul>
        {posts.slice(0, visible).map((post) => (
          <li key={post._id}>
            <PostCard.Root
              post={post}
              morph={post.slug !== featuredSlug}
            >
              <PostCard.Cover />
              <PostCard.Body>
                <PostCard.Date />
                <PostCard.Title>
                  <h3>{post.title}</h3>
                </PostCard.Title>
                <PostCard.Categories />
                <PostCard.Action className="button secondary light">
                  Read more
                </PostCard.Action>
              </PostCard.Body>
            </PostCard.Root>
          </li>
        ))}
      </ul>
      {visible < posts.length && (
        <button
          type="button"
          className="button primary dark"
          onClick={() =>
            setVisible((count) => count + PAGE_SIZE)
          }
        >
          Load more
        </button>
      )}
    </div>
  )
}
