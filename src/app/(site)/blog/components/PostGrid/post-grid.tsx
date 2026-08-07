"use client"

import { useState } from "react"
import { PostCard } from "@/components/PostCard"
import type { PostPreview } from "@/sanity/query"
import "./post-grid.css"

const PAGE_SIZE = 6

export function PostGrid({
  posts,
  text,
}: {
  posts: PostPreview[]
  text: { readMore: string; loadMore: string }
}) {
  const [visible, setVisible] = useState(PAGE_SIZE)
  return (
    <div className="blog-grid">
      <ul>
        {posts.slice(0, visible).map((post) => (
          <li key={post._id}>
            <PostCard.Root post={post}>
              <PostCard.Cover />
              <PostCard.Body>
                <PostCard.Date />
                <PostCard.Title>
                  <h3>{post.title}</h3>
                </PostCard.Title>
                <PostCard.Categories />
                <PostCard.Action className="button secondary light">
                  {text.readMore}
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
          {text.loadMore}
        </button>
      )}
    </div>
  )
}
