import { revalidateTag } from "next/cache"
import type { NextRequest } from "next/server"
import { parseBody } from "next-sanity/webhook"

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_WEBHOOK_SECRET
  if (!secret) {
    return Response.json(
      { message: "SANITY_WEBHOOK_SECRET is not set" },
      { status: 500 },
    )
  }

  // Third arg skips parseBody's 3s content-lake consistency wait — the handler
  // runs no queries, so there is nothing to wait for.
  const { isValidSignature, body } = await parseBody<{
    _type: string
  }>(request, secret, false)
  if (!isValidSignature) {
    return Response.json(
      { message: "Invalid signature" },
      { status: 401 },
    )
  }
  if (!body?._type) {
    return Response.json(
      { message: "Missing _type" },
      { status: 400 },
    )
  }

  const tags = tagsFor(body._type)
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 })
  }
  return Response.json({ revalidated: tags })
}

// The document → tags mapping (SYSTEM_DESIGN §5): post/category/author
// publishes bust all post surfaces (detail pages embed prev/next/related, so
// they depend on the whole post set); the blog singleton busts chrome plus
// posts (it carries the featured pick); the other singletons are chrome only.
function tagsFor(type: string): string[] {
  switch (type) {
    case "post":
    case "category":
    case "author":
      return ["posts"]
    case "blog":
      return ["chrome", "posts"]
    case "header":
    case "footer":
    case "metadata":
      return ["chrome"]
    default:
      return []
  }
}
