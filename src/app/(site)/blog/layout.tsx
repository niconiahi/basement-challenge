// Route-scoped blog styles: imported here so they code-split to /blog and
// /blog/category and never ship on other routes. No DOM wrapper.
import "./blog.css"
import "./components/CategoryTabs/category-tabs.css"

export default function BlogLayout({
  children,
}: LayoutProps<"/blog">) {
  return children
}
