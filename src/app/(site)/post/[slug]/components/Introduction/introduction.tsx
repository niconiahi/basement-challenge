import { ViewTransition } from "react"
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
  // shared-element view-transition names pair these parts with the source card
  slug: string
  // the opening paragraph (body[0]) — pulled up from the article into the
  // lede column by the page; null when the body doesn't start with a block
  intro: Post["body"] | null
}

// The post's introduction: title (start/4) + opening column (7/12) +
// information row, subgridding the body's 12 tracks one level further. It is a
// <section>, not a landmark — the page's sole <header> is the site chrome.
export function Introduction({
  slug,
  title,
  summary,
  date,
  authors,
  categories,
  intro,
}: IntroductionProps) {
  return (
    <section className="introduction">
      <ViewTransition
        name={`post-${slug}-title`}
        share="vt-title"
        default="none"
      >
        {/* face in introduction.css (text-post-heading) — a utility class
            here would win the layer order over the component rule */}
        <h1>{title}</h1>
      </ViewTransition>
      <div className="opening">
        <ViewTransition
          name={`post-${slug}-summary`}
          share="vt-summary"
          default="none"
        >
          <p className="summary text-regular-md">
            {summary}
          </p>
        </ViewTransition>
        {intro && <PostIntro value={intro} />}
      </div>
      <div className="information">
        <p className="byline text-semibold-xs">
          <ViewTransition
            name={`post-${slug}-date`}
            share="vt-meta"
            default="none"
          >
            <time dateTime={date}>
              {longDate.format(new Date(date))}
            </time>
          </ViewTransition>
          <span className="dot" aria-hidden />
          {authors.map((author) => author.name).join(", ")}
        </p>
        <ViewTransition
          name={`post-${slug}-categories`}
          share="vt-meta"
          default="none"
        >
          <div className="categories">
            {categories.map((category) => (
              <CategoryChip
                key={category.slug}
                category={category}
              />
            ))}
          </div>
        </ViewTransition>
      </div>
    </section>
  )
}
