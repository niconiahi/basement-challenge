# Deploy + handoff

Status: open
Blocked by: 01

## Goal

The three deliverable links live and the reviewers inside.

## Tasks

- [ ] Vercel project from the GitHub repo; env vars set
      (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`,
      `SANITY_WEBHOOK_SECRET`); production deploy green.
- [ ] Sanity webhook pointed at the production URL; end-to-end freshness check:
      publish in `/studio` → live page updates within seconds.
- [ ] Sanity CORS origin for the production domain (Studio at `/studio` works
      live).
- [ ] Invite `valebearzotti` to the GitHub repo; invite
      valentina@basement.studio to the Sanity project.
- [ ] Reply to the challenge email with repo, deployment, and CMS links.

## Done when

All three links work logged-out (site) and for the invited reviewers (repo,
Studio); the email is sent.
