# Webhook revalidation

Status: open
Blocked by: 02

## Goal

A publish in Studio is visible on the live site within seconds, without a
redeploy.

## Tasks

- [ ] Tag every fetch (SYSTEM_DESIGN §5): detail queries `post:${_id}`, list
      queries `posts`, chrome queries `chrome`. (`_id` is cache identity; slug is
      URL-only.)
- [ ] Route handler at `app/api/webhook/sanity/route.ts`: validate the Sanity
      webhook signature against `SANITY_WEBHOOK_SECRET`
      (`@sanity/webhook` `isValidSignature`), map the changed document to tags —
      post publish → its `post:${_id}` + `posts`; category/author → `posts` +
      touched posts; singleton → `chrome` (plus `posts` for `blog.featured`) —
      and `revalidateTag` each.
- [ ] Reject invalid signatures with 401; respond 200 with the revalidated tags.
- [ ] Create the webhook in sanity.io/manage pointing at the deployed URL
      (finalized in the launch spec; use a preview deploy or `sanity webhook` +
      tunnel to verify now).
- [ ] Fallback decision stands: if wiring fights us, time-based ISR
      (`revalidate: 60`) — but try the webhook first.

## Done when

Publishing a post edit flips the rendered page within seconds; a bad-signature
request is rejected.
