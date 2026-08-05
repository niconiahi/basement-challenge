# Webhook revalidation

Status: done
Blocked by: 02

## Goal

A publish in Studio is visible on the live site within seconds, without a
redeploy.

## Tasks

- [x] Tag every fetch (SYSTEM_DESIGN §5): detail queries `post:${_id}`, list
      queries `posts`, chrome queries `chrome`. (`_id` is cache identity; slug is
      URL-only.)
- [x] Route handler at `app/api/webhook/sanity/route.ts`: validate the Sanity
      webhook signature against `SANITY_WEBHOOK_SECRET`
      (`@sanity/webhook` `isValidSignature`), map the changed document to tags —
      post publish → its `post:${_id}` + `posts`; category/author → `posts` +
      touched posts; singleton → `chrome` (plus `posts` for `blog.featured`) —
      and `revalidateTag` each.
- [x] Reject invalid signatures with 401; respond 200 with the revalidated tags.
- [ ] Create the webhook in sanity.io/manage pointing at the deployed URL
      (finalized in the launch spec; use a preview deploy or `sanity webhook` +
      tunnel to verify now). **Deferred to launch** — handler verified locally
      with real HMAC-signed requests instead (see Comments).
- [x] Fallback decision stands: if wiring fights us, time-based ISR
      (`revalidate: 60`) — but try the webhook first. Webhook wiring did not
      fight us; no fallback needed.

## Done when

Publishing a post edit flips the rendered page within seconds; a bad-signature
request is rejected.

## Comments

2026-08-04 — Implemented. Notes:

- Tagged fetch layer is `src/sanity/fetch.ts` (`fetchBlog`, `fetchCategory`,
  `fetchPost`, `fetchChrome`, `fetchSlugs`, `fetchCategorySlugs`) — pages built
  in later features fetch through it, never `client.fetch` directly. The detail
  tag is `post:${_id}` but the URL carries only the slug, so `fetchPost` first
  resolves slug → `_id` (`POST_ID_QUERY`, tagged `posts` — a slug change is a
  post publish, which busts it) and then tags the real fetch with the id.
- Signature validation uses `parseBody` from `next-sanity/webhook` (wraps
  `@sanity/webhook`'s `isValidSignature` — already installed, no new dep).
- Next 16: single-arg `revalidateTag(tag)` is deprecated; the handler uses
  `revalidateTag(tag, { expire: 0 })`, the documented webhook pattern for
  immediate expiry.
- Flipped the client to `useCdn: false`: Next's tagged data cache owns caching
  now, and the API CDN would serve stale results to the very refetch a
  revalidation triggers.
- Verified against the local dev server with real HMAC-signed requests
  (`scripts/check-webhook.mjs` — reusable against a preview/production URL for
  the launch step): bad signature → 401; post publish → 200
  `["post:<id>","posts"]`; category publish → 200 with `posts` (+ touched
  posts via `REFERENCING_POST_IDS_QUERY`, executed live against the dataset);
  footer publish → 200 `["chrome"]`.
- Remaining for launch spec: create the webhook in sanity.io/manage (projection
  `{_type, _id}`, secret `SANITY_WEBHOOK_SECRET`) pointing at the deployed
  `/api/webhook/sanity`, then rerun `scripts/check-webhook.mjs <deploy-url>`.

2026-08-04 (later) — Tag design revised after review. The review found that
per-post `post:${_id}` tags leave sibling detail pages stale: prev/next/related
are computed from the whole post set, so publishing post B never refreshed post
A's neighbors/related. Surgical alternatives (chronological neighbors +
category-sharers + newest-backfill consumers) converge on "all posts" in
practice, so the decision (user, in-session) is one shared `posts` tag for all
post surfaces including detail pages — always fresh everywhere, and revalidation
being lazy makes the cost one small refetch per page on its next visit. This
made the whole `_id` machinery dead weight, so it was deleted: `POST_ID_QUERY`,
the slug→id double fetch in `fetchPost` (detail pages now cost one round-trip,
not two), `REFERENCING_POST_IDS_QUERY`, and the webhook's touched-posts fetch
(the handler is now query-free). SYSTEM_DESIGN §5 + deep-dive row 7 and NAMING
§2/§8 + decision row 17 updated. Webhook projection only needs `{_type}` now,
though `{_type, _id}` stays fine.
