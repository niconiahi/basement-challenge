"use client"

import { useState } from "react"
import { PostCard } from "@/components/post-card"
import type { PostPreview } from "@/sanity/query"

const PAGE_SIZE = 6

// The only client surface: reveal six cards per LOAD MORE click, button gone
// when the list is exhausted. The grid itself is intrinsic (auto-fit minmax
// in the CSS) — no layout component class.
export function PostGrid({
  posts,
}: {
  posts: PostPreview[]
}) {
  const [visible, setVisible] = useState(PAGE_SIZE)
  return (
    <div className="post-grid">
      <ul>
        {posts.slice(0, visible).map((post) => (
          <li key={post._id}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
      {visible < posts.length && (
        <button
          type="button"
          className="button dark"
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
