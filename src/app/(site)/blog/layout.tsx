// The blog page shell (hero + list). CategoryTabs and PostGrid import their own
// colocated styles. Route-scoped here so it code-splits to /blog and
// /blog/category and never ships on other routes. No DOM wrapper.
import "./styles.css"

export default function BlogLayout({
  children,
}: LayoutProps<"/blog">) {
  return children
}
