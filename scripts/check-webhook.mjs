// Sends signed requests to the webhook route and asserts the tag mapping.
// Usage: SANITY_WEBHOOK_SECRET=... node scripts/check-webhook.mjs [base-url]
// Defaults to http://localhost:3000 — pass the preview/production URL to
// verify a deploy.
import { createHmac } from "node:crypto"

const base = process.argv[2] ?? "http://localhost:3000"
const secret = process.env.SANITY_WEBHOOK_SECRET
if (!secret)
  throw new Error("SANITY_WEBHOOK_SECRET is not set")

function sign(body, s, t = Date.now()) {
  const digest = createHmac("sha256", s.trim())
    .update(`${t}.${body}`, "utf8")
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
  return `t=${t},v1=${digest}`
}

async function send(doc, s) {
  const body = JSON.stringify(doc)
  const res = await fetch(`${base}/api/webhook/sanity`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "sanity-webhook-signature": sign(body, s),
    },
    body,
  })
  return { status: res.status, json: await res.json() }
}

const checks = [
  {
    name: "bad signature is rejected",
    run: () =>
      send({ _type: "post", _id: "x" }, "wrong-secret"),
    expect: ({ status }) => status === 401,
  },
  {
    name: "post publish revalidates its tag + posts",
    run: () =>
      send({ _type: "post", _id: "abc123" }, secret),
    expect: ({ status, json }) =>
      status === 200 &&
      json.revalidated.includes("post:abc123") &&
      json.revalidated.includes("posts"),
  },
  {
    name: "category publish revalidates posts (+ touched posts)",
    run: () =>
      send(
        { _type: "category", _id: "no-such-category" },
        secret,
      ),
    expect: ({ status, json }) =>
      status === 200 && json.revalidated.includes("posts"),
  },
  {
    name: "singleton publish revalidates chrome",
    run: () =>
      send({ _type: "footer", _id: "footer" }, secret),
    expect: ({ status, json }) =>
      status === 200 && json.revalidated.includes("chrome"),
  },
]

for (const { name, run, expect } of checks) {
  const result = await run()
  if (!expect(result)) {
    console.error(`FAIL ${name}:`, JSON.stringify(result))
    process.exit(1)
  }
  console.log(`ok ${name}`)
}
console.log("all checks passed")
