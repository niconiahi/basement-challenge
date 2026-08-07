import { PostCard } from "@/components/PostCard"
import type { PostPreview } from "@/sanity/query"
import "./related-posts.css"

// The 3 GROQ-computed posts as fixed-width cards in a flex row —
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
      {/* face in related-posts.css (text-post-heading) — a utility class
          here would win the layer order over the component rule */}
      <h2>Related Posts</h2>
      <ul className="posts">
        {posts.map((post) => (
          <li key={post._id}>
            <PostCard.Root post={post} morph={false}>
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
    </section>
  )
}
