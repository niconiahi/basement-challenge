import { PostCard } from "@/components/PostCard"
import type { PostPreview } from "@/sanity/query"

// The 3 GROQ-computed posts as fixed-width cards in a flex row (post.css) —
// on desktop the row bleeds past the content edge as drawn; below the
// breakpoint it stacks. No LOAD MORE, so no client component.
export function RelatedPosts({
  posts,
}: {
  posts: PostPreview[]
}) {
  if (posts.length === 0) return null
  return (
    <section className="related">
      <h2 className="text-heading">Related Posts</h2>
      <ul className="posts">
        {posts.map((post) => (
          <li key={post._id}>
            <PostCard.Root post={post}>
              <PostCard.Cover />
              <PostCard.Body>
                <PostCard.Date />
                <PostCard.Title />
                <PostCard.Categories />
                <PostCard.Action className="button secondary light">
                  Read more
                </PostCard.Action>
              </PostCard.Body>
            </PostCard.Root>
          </li>
        ))}
      </ul>
    </section>
  )
}
