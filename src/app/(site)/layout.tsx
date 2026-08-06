import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { fetchChrome } from "@/sanity/fetch"
// The body grid lives here (not app.css) so it code-splits to site routes
// and never loads on /studio.
import "./site.css"

// The shared shell: every site route mounts inside the chrome singletons.
export default async function SiteLayout({
  children,
}: LayoutProps<"/">) {
  const { header, footer } = await fetchChrome()
  return (
    <>
      <Header header={header} />
      {children}
      <Footer footer={footer} />
    </>
  )
}
