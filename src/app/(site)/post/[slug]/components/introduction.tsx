import { CategoryChip } from "@/components/category-chip"
import { PostIntro } from "@/components/post-body"
import { longDate } from "@/lib/date"
import type { POST_QUERY_RESULT } from "@/sanity/type.generated"

type Post = NonNullable<POST_QUERY_RESULT>

type IntroductionProps = Pick<
  Post,
  "title" | "summary" | "date" | "authors" | "categories"
> & {
  // the opening paragraph (body[0]) — pulled up from the article into the
  // lede column by the page; null when the body doesn't start with a block
  intro: Post["body"] | null
}

// The post's introduction: title (cols 1/4) + lede (cols 7/12) + meta row,
// laid out on the .post-header grid in post.css.
export function Introduction({
  title,
  summary,
  date,
  authors,
  categories,
  intro,
}: IntroductionProps) {
  return (
    <header className="post-header">
      <h1 className="text-heading">{title}</h1>
      <div className="lede">
        <p className="summary text-lede">{summary}</p>
        {intro && <PostIntro value={intro} />}
      </div>
      <div className="meta">
        <p className="byline text-label">
          <time dateTime={date}>
            {longDate.format(new Date(date))}
          </time>
          <span className="dot" aria-hidden />
          {authors.map((author) => author.name).join(", ")}
        </p>
        <div className="categories">
          {categories.map((category) => (
            <CategoryChip
              key={category.slug}
              category={category}
            />
          ))}
        </div>
      </div>
    </header>
  )
}
