import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { fetchChrome } from "@/sanity/fetch"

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
