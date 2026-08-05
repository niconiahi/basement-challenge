import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { notFound } from "next/navigation"
import { ImageResponse } from "next/og"
import { longDate } from "@/lib/date"
import {
  fetchChrome,
  fetchPost,
  fetchSlugs,
} from "@/sanity/fetch"

// Same params as the page, so the image prerenders (and revalidates)
// alongside it instead of rendering on demand.
export async function generateStaticParams() {
  const slugs = await fetchSlugs()
  return slugs.map((slug) => ({ slug }))
}

export const alt = "basement blog"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// ponytail: satori can't read CSS variables — --color-black / --color-white
// hand-mirrored from src/styles/app.css.
const black = "#000000"
const white = "#E6E6E6"

// The TTFs never change at runtime — read once per process, not per render.
const fonts = Promise.all([
  readFile(
    join(
      process.cwd(),
      "src/assets/fonts/Geist-SemiBold.ttf",
    ),
  ),
  readFile(
    join(
      process.cwd(),
      "src/assets/fonts/GeistMono-Medium.ttf",
    ),
  ),
])

// The share card in the site's typographic language: mono uppercase site
// label, semibold title, mono uppercase date + categories. Rides the tagged
// fetchPost, so it revalidates with the page.
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [post, { metadata }, [sans, mono]] =
    await Promise.all([
      fetchPost(slug),
      fetchChrome(),
      fonts,
    ])
  if (!post) notFound()
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: black,
        color: white,
        padding: 72,
      }}
    >
      <div
        style={{
          fontFamily: "Geist Mono",
          fontSize: 28,
          letterSpacing: "-0.01em",
          textTransform: "uppercase",
        }}
      >
        {metadata.title}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 40,
        }}
      >
        <div
          style={{
            fontFamily: "Geist",
            fontSize: 76,
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
          }}
        >
          {post.title}
        </div>
        <div
          style={{
            display: "flex",
            gap: 32,
            fontFamily: "Geist Mono",
            fontSize: 28,
            letterSpacing: "-0.01em",
            textTransform: "uppercase",
          }}
        >
          <span>
            {longDate.format(new Date(post.date))}
          </span>
          <span>
            {post.categories
              .map((category) => category.title)
              .join(" / ")}
          </span>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Geist", data: sans, weight: 600 },
        { name: "Geist Mono", data: mono, weight: 500 },
      ],
    },
  )
}
