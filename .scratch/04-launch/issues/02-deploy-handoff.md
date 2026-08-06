# Deploy + handoff

Status: open
Blocked by: 01

## Goal

The three deliverable links live and the reviewers inside.

## Tasks

- [x] Vercel project from the GitHub repo; env vars set
      (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`,
      `SANITY_WEBHOOK_SECRET`); production deploy green.
- [x] Sanity webhook pointed at the production URL; end-to-end freshness check:
      publish in `/studio` → live page updates within seconds.
- [x] Sanity CORS origin for the production domain (Studio at `/studio` works
      live).
- [x] Invite `valebearzotti` to the GitHub repo; invite
      valentina@basement.studio to the Sanity project.
- [ ] Reply to the challenge email with repo, deployment, and CMS links.

## Done when

All three links work logged-out (site) and for the invited reviewers (repo,
Studio); the email is sent.

## Comments

**2026-08-06 — deploy-readiness verified (agent).** No code to implement here;
this is a credentialed external-ops runbook. Verified before handoff:

- **Prod dataset already seeded** — `production` on project `5xktkmn5` holds 8
  posts, `blog`/`metadata`/`header`/`footer` singletons, 2 authors, 3
  categories, 9 image assets (matches `seed/production.ndjson`). The spec's
  "seed imported to production" task is done; no import step needed.
- **Secret safe to push** — `.env.local` is untracked/gitignored and
  `SANITY_WEBHOOK_SECRET` appears in no tracked file.
- **Code deploy-ready** — client + webhook route read the three env vars; no
  hardcoded project/dataset.

Remaining tasks are all yours (need Vercel/GitHub/email creds): no git remote
yet, Vercel CLI not logged in. Sanity CLI is authed — agent can drive
`sanity cors add` and `sanity users invite` once the prod URL exists / on your
go-ahead.

**2026-08-06 — deployed + wired (agent + user).** All but the email done:

- **GitHub** — public repo `niconiahi/basement-challenge`, `main` in sync;
  `valebearzotti` invited (read).
- **Vercel** — deployed to prod: **https://basement-challenge-virid.vercel.app**
  (project `prj_ekXqV8cZWl02xvgs8LUTNIRhyoy0`, org `team_EEvtieEmstKBcvLS2XmniPK1`).
  Three env vars set across prod/preview/dev. Renders real Sanity content
  logged-out.
- **Sanity** (project `5xktkmn5`, owned by the GitHub-login account, *not* the
  Google one that owns the throwaway `saf`/`zsy1jlpv` trial) — CORS origin
  added for the prod domain; `/studio` returns 200 live; `valentina@basement.studio`
  invited with editor access; webhook "prod revalidate" → `/api/webhook/sanity`
  created (dashboard).
- **Freshness e2e** — patched a post title via the mutate API → marker live on
  `/blog` in ~2s → restored. Webhook + `revalidateTag` confirmed on prod.

Left: user replies to the challenge email with the three links (repo /
deployment / CMS = `https://www.sanity.io/manage/project/5xktkmn5`).
