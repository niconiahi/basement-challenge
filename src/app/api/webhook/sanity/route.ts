import { revalidateTag } from "next/cache"
import type { NextRequest } from "next/server"
import { parseBody } from "next-sanity/webhook"
import * as v from "valibot"
import { TAG } from "@/sanity/fetch"

// The webhook is a trust boundary with external callers, so the body is
// safeParsed (400 on failure), not the throwing parse the singletons use.
const WEBHOOK_BODY_SCHEMA = v.object({
  _type: v.pipe(v.string(), v.nonEmpty()),
})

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
  const { isValidSignature, body } = await parseBody(
    request,
    secret,
    false,
  )
  if (!isValidSignature) {
    return Response.json(
      { message: "Invalid signature" },
      { status: 401 },
    )
  }
  const parsed = v.safeParse(WEBHOOK_BODY_SCHEMA, body)
  if (!parsed.success) {
    return Response.json(
      { message: "Missing _type" },
      { status: 400 },
    )
  }

  const tags = tagsFor(parsed.output._type)
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 })
  }
  return Response.json({ revalidated: tags })
}

// The document → tags mapping (SYSTEM_DESIGN §5): post/category/author
// publishes bust all post surfaces, so no grid card or prev/next/related link
// ever points at a nonexistent post; the blog singleton busts chrome plus
// post (it carries the featured pick); the other singletons are chrome only.
function tagsFor(type: string): string[] {
  switch (type) {
    case "post":
    case "category":
    case "author":
      return [TAG.post]
    case "blog_page":
      return [TAG.chrome, TAG.post]
    case "post_page":
      return [TAG.post]
    case "header":
    case "footer":
    case "metadata":
      return [TAG.chrome]
    default:
      return []
  }
}
