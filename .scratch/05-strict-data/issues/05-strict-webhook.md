# 05 — Strict webhook: Valibot-parsed body

**What to build:** The revalidation webhook checks its body with Valibot
instead of a hand-rolled guard. A `WEBHOOK_BODY_SCHEMA` (`_type` non-empty
string) replaces both the `!body?._type` guard and `parseBody`'s
type-assertion generic; `v.safeParse` narrows, and a failed parse still
answers 400 — this is a trust boundary with external callers, so it's
`safeParse` returning a status code, not the throwing `parse` the singletons
use.

**Blocked by:** 01 — Strict chrome (valibot in place).

**Status:** ready-for-agent

Locked shape (from the grilling):

```ts
const WEBHOOK_BODY_SCHEMA = v.object({ _type: v.pipe(v.string(), v.nonEmpty()) })

  const { isValidSignature, body } = await parseBody(request, secret, false)
  ...
  const parsed = v.safeParse(WEBHOOK_BODY_SCHEMA, body)
  if (!parsed.success) {
    return Response.json({ message: "Missing _type" }, { status: 400 })
  }
  const tags = tagsFor(parsed.output._type)
```

- [ ] `WEBHOOK_BODY_SCHEMA` defined: object with `_type` as non-empty string
- [ ] Handler uses `v.safeParse` on the body; the `!body?._type` guard and the `parseBody<{ _type: string }>` generic are gone
- [ ] Failed parse returns 400 with the existing message; success reads `_type` from the parse output