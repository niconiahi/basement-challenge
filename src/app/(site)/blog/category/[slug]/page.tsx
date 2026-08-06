import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  fetchCategory,
  fetchCategorySlugs,
} from "@/sanity/fetch"
import { CategoryTabs } from "../../components/CategoryTabs"
import { PostGrid } from "../../components/PostGrid"

// One prerendered page per category: same shell as the index, no featured
// slot, posts containing the category.
export async function generateStaticParams() {
  const slugs = await fetchCategorySlugs()
  return slugs.map((slug) => ({ slug }))
}

// Category title slots into the root layout's `%s — <site title>` template;
// the duplicate fetchCategory dedupes against the page's own fetch.
export async function generateMetadata({
  params,
}: PageProps<"/blog/category/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const { category } = await fetchCategory(slug)
  if (!category) return {}
  return {
    title: category.title,
    alternates: { canonical: `/blog/category/${slug}` },
  }
}

export default async function CategoryPage({
  params,
}: PageProps<"/blog/category/[slug]">) {
  const { slug } = await params
  const { blog, category, posts, categories } =
    await fetchCategory(slug)
  if (!category) notFound()
  return (
    <main>
      <section className="blog-hero">
        <div className="max-w-content mx-auto">
          <h1 className="text-display">
            {blog.heroHeading}
          </h1>
        </div>
      </section>
      <section className="blog-list">
        <div className="max-w-content mx-auto">
          <h2 className="text-display">
            {blog.listHeading}
          </h2>
          <CategoryTabs
            categories={categories}
            active={slug}
          />
          <PostGrid posts={posts} />
        </div>
      </section>
    </main>
  )
}
