import type { Metadata } from "next"
import localFont from "next/font/local"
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

export const metadata: Metadata = {
  title: "basement blog",
  description: "basement blog challenge",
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
