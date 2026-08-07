import { PostCard } from "@/components/PostCard"
import type { PostPreview } from "@/sanity/query"
import "./related-posts.css"

export function RelatedPosts({
  posts,
  text,
}: {
  posts: PostPreview[]
  text: { relatedHeading: string; readMore: string }
}) {
  if (posts.length === 0) return null
  return (
    <section className="related">

      <h2>{text.relatedHeading}</h2>
      <ul className="posts">
        {posts.map((post) => (
          <li key={post._id}>

            <PostCard.Root post={post}>
              <PostCard.Cover />
              <PostCard.Body>
                <PostCard.Date />
                <PostCard.Title>
                  <h3>{post.title}</h3>
                </PostCard.Title>
                <PostCard.Categories />
                <PostCard.Action className="button secondary dark">
                  {text.readMore}
                </PostCard.Action>
              </PostCard.Body>
            </PostCard.Root>
          </li>
        ))}
      </ul>
    </section>
  )
}
