# Spec: launch

Status: open
Labels: ready-for-agent
Blocked by: 03-pages
Locked inputs: `docs/CHALLENGE.md` (deliverables), `docs/SYSTEM_DESIGN.md` §2.

## Problem Statement

A finished site that isn't deployed, audited, and documented fails the brief: the
deliverable is three links (repo, deployment, CMS) plus a README, reviewed by a
human who will run Lighthouse and a keyboard.

## Solution

The site live on Vercel with the webhook pointed at production, audits driven to
target and regressions fixed, the README documenting features/decisions/trade-offs,
and the reviewers invited — reply-ready.

## User Stories

1. As the reviewer, I want the site deployed on Vercel, so that I can audit the real production build.
2. As the reviewer, I want Lighthouse at or near 100/100/100/100 on both routes, so that the performance bar is demonstrably met.
3. As the reviewer, I want to navigate the whole site with only a keyboard, so that the accessibility priority is verifiable.
4. As the reviewer, I want a README listing implemented features, technical decisions, trade-offs, and caveats, so that I can evaluate judgment, not just output.
5. As the reviewer (`valebearzotti` / valentina@basement.studio), I want GitHub and Sanity invites, so that I can actually open the repo and the Studio.
6. As an editor, I want the production webhook wired and verified, so that freshness works on the real site, not just locally.
7. As the developer, I want env vars set in Vercel and the seed imported to the production dataset, so that the deployment is self-sufficient.

## Implementation Decisions

- Deploy target Vercel, single deployment serving site + `/studio` (locked).
- Audits are hand-run (no CI gate — locked "no test harness" extends here):
  Lighthouse on `/blog` and a post page, keyboard-only pass, reduced-motion pass;
  fix what they surface before invites go out.
- README per the brief: plain list of features, decisions, trade-offs, caveats —
  pointing at the locked docs for depth rather than duplicating them.
- Handoff exactly per CHALLENGE.md: invite `valebearzotti` (GitHub) and
  valentina@basement.studio (Sanity), then reply to the email with repo,
  deployment, and CMS links.

## Testing Decisions

This spec *is* the testing pass: the audits above, plus an end-to-end freshness
check (publish in production Studio → live page updates within seconds).

## Out of Scope

- New features or visual changes beyond what audits force.
- The ANIMATION spec effort — begins after this ships, as its own map.

## Further Notes

If Lighthouse dips below target, budget goes to fixing the cause, not disputing
the metric — the brief says compromise scope, not polish.
