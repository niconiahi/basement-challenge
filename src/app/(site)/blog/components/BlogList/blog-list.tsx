"use client"

import { useState } from "react"
import type { PostPreview } from "@/sanity/query"
import { CategoryTabs } from "../CategoryTabs"
import { PostGrid } from "../PostGrid"

export function BlogList({
  posts,
  categories,
  text,
}: {
  posts: PostPreview[]
  categories: {
    title: string | null
    slug: string | null
  }[]
  text: {
    allPosts: string
    readMore: string
    loadMore: string
  }
}) {
  const [active, setActive] = useState<string>()
  const filtered = active
    ? posts.filter((post) =>
        post.categories?.some(
          (category) => category.slug === active,
        ),
      )
    : posts
  return (
    <>
      <CategoryTabs
        categories={categories}
        active={active}
        onSelect={setActive}
        text={text}
      />
      <PostGrid
        key={active ?? "all"}
        posts={filtered}
        text={text}
      />
    </>
  )
}
