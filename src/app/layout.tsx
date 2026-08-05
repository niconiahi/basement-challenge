import type { Metadata } from "next"
import localFont from "next/font/local"
import { fetchChrome } from "@/sanity/fetch"
import { composeImageProps } from "@/sanity/image"
import "@/styles/app.css"

const geist = localFont({
  src: [
    {
      path: "../assets/fonts/Geist-Regular.woff2",
      weight: "400",
    },
    {
      path: "../assets/fonts/Geist-Medium.woff2",
      weight: "500",
    },
    {
      path: "../assets/fonts/Geist-SemiBold.woff2",
      weight: "600",
    },
  ],
  variable: "--font-geist-sans",
})

const geistMono = localFont({
  src: [
    {
      path: "../assets/fonts/GeistMono-Medium.woff2",
      weight: "500",
    },
  ],
  variable: "--font-geist-mono",
})

// Site-wide metadata rides the CMS `metadata` singleton: title (also the
// template for per-page titles), description, and the exported 1200×630 OG
// frame that covers every route without its own opengraph-image file.
export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await fetchChrome()
  const title = metadata.title
  const ogImage = composeImageProps(metadata.ogImage)
  return {
    // ponytail: no custom-domain env var yet — Vercel's production URL,
    // localhost otherwise; swap for a SITE_URL env when a domain lands.
    metadataBase: new URL(
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000",
    ),
    title: { default: title, template: `%s — ${title}` },
    description: metadata.description,
    openGraph: ogImage
      ? {
          images: [
            {
              url: ogImage.src,
              width: ogImage.width,
              height: ogImage.height,
            },
          ],
        }
      : undefined,
  }
}

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  )
}
