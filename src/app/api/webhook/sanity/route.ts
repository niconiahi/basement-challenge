import { revalidateTag } from "next/cache"
import type { NextRequest } from "next/server"
import { parseBody } from "next-sanity/webhook"
import { client } from "@/sanity/client"
import { REFERENCING_POST_IDS_QUERY } from "@/sanity/query"

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_WEBHOOK_SECRET
  if (!secret) {
    return Response.json(
      { message: "SANITY_WEBHOOK_SECRET is not set" },
      { status: 500 },
    )
  }

  // Third arg skips parseBody's 3s content-lake consistency wait: the only
  // follow-up query (REFERENCING_POST_IDS_QUERY) reads references *to* the
  // published doc, which the publish itself doesn't change.
  const { isValidSignature, body } = await parseBody<{
    _type: string
    _id: string
  }>(request, secret, false)
  if (!isValidSignature) {
    return Response.json(
      { message: "Invalid signature" },
      { status: 401 },
    )
  }
  if (!body?._type || !body._id) {
    return Response.json(
      { message: "Missing _type or _id" },
      { status: 400 },
    )
  }

  const tags = await tagsFor(body._type, body._id)
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 })
  }
  return Response.json({ revalidated: tags })
}

// The document → tags mapping (SYSTEM_DESIGN §5): a post publish busts its own
// detail page and the lists; category/author publishes bust the lists and every
// post that references them; the blog singleton busts chrome plus lists (it
// carries the featured pick); the other singletons are chrome only.
async function tagsFor(
  type: string,
  id: string,
): Promise<string[]> {
  switch (type) {
    case "post":
      return [`post:${id}`, "posts"]
    case "category":
    case "author": {
      const postIds = await client.fetch(
        REFERENCING_POST_IDS_QUERY,
        { id },
      )
      return [
        "posts",
        ...postIds.map((postId) => `post:${postId}`),
      ]
    }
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
