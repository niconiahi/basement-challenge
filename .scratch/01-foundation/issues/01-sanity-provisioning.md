# Sanity provisioning

Status: open
Mode: HITL — manual clicks by the user

## Goal

The Sanity backend exists and its credentials are recorded, so every later issue
has something real to point at.

## Tasks

- [ ] Create a Sanity project (sanity.io → new project) named for the challenge.
- [ ] Create the `production` dataset (public).
- [ ] Record in `.env.local`: `NEXT_PUBLIC_SANITY_PROJECT_ID`,
      `NEXT_PUBLIC_SANITY_DATASET=production` (names locked, NAMING §9).
- [ ] Generate an API token with write access (needed later for
      `sanity dataset import`) — store it outside the repo.
- [ ] Generate a random `SANITY_WEBHOOK_SECRET` (e.g. `openssl rand -hex 32`) into
      `.env.local`; the webhook itself is wired in the `content` spec.

## Done when

`.env.local` holds the three vars and the dataset is visible in sanity.io/manage.
