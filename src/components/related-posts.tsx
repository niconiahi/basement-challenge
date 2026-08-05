import { PostCard } from "@/components/PostCard"
import type { PostPreview } from "@/sanity/query"

// The 3 GROQ-computed posts as cards. .post-grid is pure CSS — reused without
// the LOAD MORE client component; the Figma's off-grid drawing is normalized
// into the normal content container (layout-measurements.md).
export function RelatedPosts({
  posts,
}: {
  posts: PostPreview[]
}) {
  if (posts.length === 0) return null
  return (
    <section className="related">
      <h2 className="text-heading">Related Posts</h2>
      <div className="post-grid">
        <ul>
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
      </div>
    </section>
  )
}
