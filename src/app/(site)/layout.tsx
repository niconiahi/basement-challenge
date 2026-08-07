import { Footer } from "@/components/Footer"
import { Header } from "@/components/Header"
import { HeaderInvert } from "@/components/HeaderInvert"
import { MenuInvert } from "@/components/MenuInvert"
import { fetchChrome } from "@/sanity/fetch"
// The body grid lives here (not app.css) so it code-splits to site routes
// and never loads on /studio.
import "./styles.css"

// The shared shell: every site route mounts inside the chrome singletons.
export default async function SiteLayout({
  children,
}: LayoutProps<"/">) {
  const { header, footer } = await fetchChrome()
  return (
    <>
      <Header header={header} />
      <HeaderInvert />
      <MenuInvert />
      {children}
      <Footer footer={footer} />
    </>
  )
}
