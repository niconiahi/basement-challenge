# Embedded Studio route setup

Type: research
Status: resolved

## Question

What is the canonical next-sanity embedded Studio route for Next.js App Router
(Next 16/Turbopack, sanity 6.8.0, next-sanity 13.2.3): a server-component page
with `dynamic = "force-static"` re-exporting `{metadata, viewport}` from
`next-sanity/studio`, or a `"use client"` page? Is the crash we hit — rendering
the page as a server component pulls `sanity.config.ts` (→ the full `sanity`
package) into the RSC module graph, where sanity's `import useSWR from "swr"`
fails under the `react-server` export condition ("Export default doesn't exist
in target module … swr/dist/index/react-server.mjs") — a known upstream issue,
and what is the sanctioned workaround? And does first-party guidance isolate the
embedded Studio from global CSS (Tailwind v4 preflight), or does it live under
the root layout with globals present?

## Answer

Researched 2026-08-04 against primary sources only: package source shipped in
this repo's `node_modules` (swr 2.5.0, sanity 6.8.0, next-sanity 13.2.3, and —
decisively — the actual `sanity init` template inside @sanity/cli 7.16.0),
sanity.io official docs, and GitHub issues in vercel/swr, sanity-io/next-sanity,
sanity-io/sanity via `gh` and web search.

### 1. The canonical setup: server page + `'use client'` in sanity.config.ts

The canonical page is a **server component** — exactly the shape we have — but
the official setup puts `'use client'` at the top of **sanity.config.ts
itself**, not in a wrapper. Two first-party sources agree verbatim.

The official docs
(https://www.sanity.io/docs/nextjs/embedding-sanity-studio-in-nextjs, states
prerequisites "Next.js 16+") prescribe `src/app/studio/[[...tool]]/page.tsx` as:

```tsx
import { NextStudio } from 'next-sanity/studio'
import config from '../../../../sanity.config'

export const dynamic = 'force-static'

export { metadata, viewport } from 'next-sanity/studio'

export default function StudioPage() {
  return <NextStudio config={config} />
}
```

and state that **"'use client' is required"** in `sanity.config.ts` (the config
file, not the route file). The `sanity init` template shipped locally confirms
this character-for-character: in
`node_modules/.pnpm/@sanity+cli@7.16.0_*/node_modules/@sanity/cli/dist/actions/init/templates/nextjs/index.js`,
`sanityStudioTemplate` (line ~42) is byte-identical to the page above, and
`sanityConfigTemplate` (line 2) begins with the literal string `'use client'`
before `defineConfig`. `initNextJs.js` (same package, line 104) writes only
`[[...tool]]/page.tsx` — no layout file, no `"use client"` page. The
metadata/viewport re-export prescription is also embedded as JSDoc in
`node_modules/next-sanity/dist/studio/index.js` lines 6–43 ("If you don't want
to change any defaults you can just re-export the viewport config directly:
`export {viewport} from 'next-sanity/studio'`"). All confirmed facts.

How this works (inference from the shipped code, but solid): `next-sanity/studio`
(`dist/studio/index.js`) is itself a server-safe module — no `"use client"`
directive — exporting the plain `metadata`/`viewport` objects plus a `NextStudio`
that wraps `next-sanity/studio/client-component`, whose
`dist/studio/client-component/index.js` line 1 **is** `"use client"` and lazily
imports the real Studio behind `Suspense` (with a source comment noting
`next/dynamic` + Turbopack limitations). So the server page never executes
Studio code; and because `sanity.config.ts` carries `'use client'`, the entire
`sanity` package graph behind it is compiled as **client** modules — the config
crosses the boundary as a client reference into the client-side `NextStudio`,
and the `sanity` package never enters the RSC (`react-server`) module graph.

### 2. The swr/react-server crash: known, intentional upstream, fixed by the client boundary

The mechanism is fully confirmed in-tree. `sanity`'s export map has **no
`react-server` condition** — `exports["."]` is the bare string `"./lib/index.js"`
(`node_modules/sanity/package.json`), so importing it from a server component
compiles its whole lib as RSC modules. Inside that lib,
`node_modules/sanity/.../lib/useBundleDocuments-BYW8M9LS.js` line 153 is
`import useSWR from "swr"`. swr 2.5.0's export map
(`node_modules/.pnpm/swr@2.5.0_react@19.2.8/node_modules/swr/package.json`)
resolves `"."` under the `react-server` condition to
`./dist/index/react-server.mjs`, and that file exports **only**
`unstable_serialize`, `preload`, and `SWRConfig` — no default export (verified
by reading the 7-line file). Hence the exact Turbopack error we saw.

This is known and **intentional** upstream. In vercel/swr#2694
("Next.js RSC import error: 'swr' does not contain a default export", labeled
documentation/question, closed — https://github.com/vercel/swr/issues/2694),
collaborator promer94 states: "Right. It is intentional. React actually does the
same thing", and gives the canonical guidance: "In Next.js App Router, all
components are React Server Components (RSC) by default. You could only import
the key serialization APIs from SWR in RSC. … You need to mark your components
with `'use client'` directive so that SWR could work properly." The same error
signature recurs across the ecosystem for any package default-importing swr
from an RSC graph under Turbopack: vercel/swr#4123 (closed,
https://github.com/vercel/swr/issues/4123) and vercel/ai#6753
(https://github.com/vercel/ai/issues/6753). Searches of sanity-io/next-sanity
and sanity-io/sanity issues for swr/react-server found **nothing** — which makes
sense: the official template never lets `sanity` into the RSC graph in the first
place, because `sanity.config.ts` opens with `'use client'`. That directive is
the sanctioned workaround; there is no first-party mention of
`serverComponentsExternalPackages`/`transpilePackages` for this (and
externalizing wouldn't help anyway, since the package still can't execute under
the react-server runtime — that last clause is inference). Our client-wrapper
(`studio.tsx` with `"use client"` owning the config import) places the exact
same boundary one file higher and is functionally equivalent — a valid variant,
just not the template's literal shape. For Turbopack history: next-sanity has
actively chased Turbopack compatibility before
(sanity-io/next-sanity#1621, embedded Studio blank under `--turbo`, closed as
fixed in next-sanity 9.5.3 — https://github.com/sanity-io/next-sanity/issues/1621).

### 3. CSS isolation: the canonical setup does NOT isolate — Studio lives under the root layout

First-party guidance creates **no** route-group, no dedicated layout, and says
nothing about global CSS: `initNextJs.js` writes only the route file plus
sanity config/cli/env files, and the embedding guide contains no CSS/Tailwind
isolation instructions (confirmed by reading both). So the canonical embedded
Studio renders under the root layout with `globals.css` — Tailwind preflight
included — present. The `metadata`/`viewport` re-exports only shape the
document head (`referrer: 'same-origin'`, `robots: 'noindex'`, `viewportFit:
'cover'` — `next-sanity/dist/studio/index.js` lines 23–49); they do not shield
the route from the layout's stylesheets or fonts.

I found **no first-party statement or issue** about Tailwind preflight breaking
the embedded Studio UI: `gh` searches of sanity-io/next-sanity for "tailwind" /
"global css" and sanity-io/sanity for "tailwind preflight" return no relevant
hits. The adjacent evidence that exists is not Sanity-specific: a Tailwind v4
discussion (https://github.com/tailwindlabs/tailwindcss/discussions/18406)
reports that v4 changed precedence so styled-components styles (which the
Studio uses — `styled-components` is a peer dep in this repo's package.json)
now interact differently with Tailwind layers than v3; it never mentions
Sanity and has only a user workaround, no maintainer answer. Older
sanity.io/answers threads about Tailwind breaking Studio concern the separate
`studio/` folder setup with a shared PostCSS config, not the embedded route.
Note also that Sanity's own official Next.js template
(https://github.com/sanity-io/sanity-template-nextjs-clean) sidesteps the
question entirely by splitting `frontend/` and `studio/` into two apps — the
embedded route is the `sanity init`-into-existing-app path. Conclusion:
isolating the Studio from preflight (e.g. a route-group layout without the
global stylesheet) is unsanctioned hardening, not the canonical setup — if
preflight visually breaks the Studio, there is no first-party fix to point to.

### What our current setup should change

Functionally: **nothing**. Our `page.tsx`
(`src/app/studio/[[...tool]]/page.tsx`) already matches the template's server
page exactly — `dynamic = "force-static"`, `{metadata, viewport}` re-exports —
and our `"use client"` wrapper (`src/app/studio/[[...tool]]/studio.tsx`)
establishes the same client boundary the official `'use client'`-in-config
approach does, which is why the swr crash is gone. The absence of CSS isolation
also matches canon. To be *literally* canonical (and drop one file), add
`'use client'` as the first line of `/Users/niconiahi/Documents/repos/basement-challenge/sanity.config.ts`
(it currently lacks it), delete `studio.tsx`, and import `NextStudio` from
`next-sanity/studio` directly in `page.tsx`. That is a cosmetic alignment, not
a fix; the current shape is a documented-equivalent variant. Keep the swr
boundary rule in mind for the future: any file that imports `sanity.config` or
the `sanity` package must sit behind a `"use client"` directive.
