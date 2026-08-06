import { CategoryChip } from "@/components/CategoryChip"
import { longDate } from "@/lib/date"
import type { POST_QUERY_RESULT } from "@/sanity/type.generated"
import { PostIntro } from "../PostBody"
import "./introduction.css"

type Post = NonNullable<POST_QUERY_RESULT>

type IntroductionProps = Pick<
  Post,
  "title" | "summary" | "date" | "authors" | "categories"
> & {
  // the opening paragraph (body[0]) — pulled up from the article into the
  // lede column by the page; null when the body doesn't start with a block
  intro: Post["body"] | null
}

// The post's introduction: title (start/4) + opening column (7/12) +
// information row, subgridding the body's 12 tracks one level further. It is a
// <section>, not a landmark — the page's sole <header> is the site chrome.
export function Introduction({
  title,
  summary,
  date,
  authors,
  categories,
  intro,
}: IntroductionProps) {
  return (
    <section className="introduction">
      <h1 className="text-heading">{title}</h1>
      <div className="opening">
        <p className="summary text-lede">{summary}</p>
        {intro && <PostIntro value={intro} />}
      </div>
      <div className="information">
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
    </section>
  )
}
