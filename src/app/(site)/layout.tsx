import { Footer } from "@/components/Footer"
import { Header } from "@/components/Header"
import { HeaderInvert } from "@/components/HeaderInvert"
import { MenuInvert } from "@/components/MenuInvert"
import { fetchChrome } from "@/sanity/fetch"
import "./styles.css"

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
