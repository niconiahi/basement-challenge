# Sanity provisioning

Status: done
Mode: HITL — manual clicks by the user

## Goal

The Sanity backend exists and its credentials are recorded, so every later issue
has something real to point at.

## Tasks

- [x] Create a Sanity project (sanity.io → new project) named for the challenge.
- [x] Create the `production` dataset (public).
- [x] Record in `.env.local`: `NEXT_PUBLIC_SANITY_PROJECT_ID`,
      `NEXT_PUBLIC_SANITY_DATASET=production` (names locked, NAMING §9).
- [x] Generate an API token with write access (needed later for
      `sanity dataset import`) — store it outside the repo.
- [x] Generate a random `SANITY_WEBHOOK_SECRET` (e.g. `openssl rand -hex 32`) into
      `.env.local`; the webhook itself is wired in the `content` spec.

## Done when

`.env.local` holds the three vars and the dataset is visible in sanity.io/manage.

## Comments

- 2026-08-04 (agent): scaffolded `.env.local` with `NEXT_PUBLIC_SANITY_DATASET=production`
  and a generated `SANITY_WEBHOOK_SECRET`; `.env*` confirmed gitignored. Remaining
  (HITL): create the Sanity project + public `production` dataset, fill in
  `NEXT_PUBLIC_SANITY_PROJECT_ID`, and store a write token outside the repo.
- 2026-08-04 (agent): user authed the Sanity CLI; created project `5xktkmn5`
  ("basement-challenge") + public `production` dataset via the management API,
  filled `NEXT_PUBLIC_SANITY_PROJECT_ID`, created an editor token
  ("dataset-import") stored at `~/.config/basement-challenge/sanity-write-token`
  (mode 600). Verified: public GROQ query answers, token create/delete
  mutation succeeds.
