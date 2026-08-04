# basement.studio — showcase research

Research date: 2026-08-04. Sources: basement.studio's own showcase pages, the live client sites (HTML and JS bundles inspected directly), and their open-source GitHub. Purpose: understand what they ship and how they animate, so a small blog site (Next.js + GSAP + Tailwind + Sanity) built as their hiring challenge can echo their taste without imitating it clumsily.

## The five most recent shipped sites

Ordered as they appear (newest first) on [basement.studio/showcase](https://basement.studio/showcase), all dated 2025. Case-study slugs verified against [basement.studio/sitemap.xml](https://basement.studio/sitemap.xml).

### 1. Vercel — vercel.com

Case study: [Vercel: A Partnership That Keeps Scaling](https://basement.studio/showcase/vercel-a-partnership-that-keeps-scaling). A partnership running since 2020 covering websites and features, the Geist typeface, marketing collateral, and event design ("360° support"), rather than one discrete site launch. Live site: [vercel.com](https://vercel.com/). The homepage's initial HTML and first-load JS bundles showed no GSAP/Three.js markers when I grepped them — Vercel's marketing surface is restrained: monochrome, typography-led, with animation carried by product-demo interfaces and subtle CSS/`requestAnimationFrame` motion rather than heavy scroll choreography. (Note: only the first ~20 script chunks were scanned; Next.js lazy-loads the rest, so this is evidence of restraint, not proof of absence.)

### 2. Cursor — cursor.com

Case study: [Cursor: AI-Powered Growth](https://basement.studio/showcase/cursor-ai-powered-growth). basement designed the site for the AI coding platform. Live site: [cursor.com](https://www.cursor.com/). Same finding as Vercel: the scanned bundles contained `requestAnimationFrame` usage but no GSAP/Three.js signatures. The page reads as a product-first site — interactive IDE/CLI demo panels, abstract landscape imagery as backdrop, motion kept subordinate to the demos (same lazy-chunk caveat applies).

### 3. Scale AI — scale.com

Case study: [Scale AI: A Partnership Built for Growth](https://basement.studio/showcase/scale-ai-a-partnership-built-for-growth). Ongoing partnership since 2021 across website and marketing collateral. Live site: [scale.com](https://scale.com/). **GSAP verified directly**: grepping scale.com's JS bundles found `gsap` (69 hits), `ScrollTrigger` (37), `SplitText` (3), and `Lenis` smooth-scrolling (39). So the recipe there is Lenis smooth scroll + GSAP ScrollTrigger timelines + SplitText line/char reveals — the canonical basement client stack.

### 4. ElevenLabs — elevenlabs.io

Case study: [ElevenLabs: Visual rebrand for the voice of AI](https://basement.studio/showcase/elevenlabs-visual-rebrand-for-the-voice-of-ai). A visual rebrand (kept the logotype; new palette, motion language, composition) built around Chladni patterns — visualizations of sound vibration — including a custom generator tool that lets ElevenLabs programmatically remix brand imagery, "complex math into a simple tool." Live site: [elevenlabs.io](https://elevenlabs.io/): initial HTML contains `<canvas>` elements and `three` references, consistent with generative/WebGL sound-wave visuals; no strong GSAP signature in the scanned bundles. The animation identity here is generative brand imagery (blur-layered, atmospheric) rather than scroll choreography.

### 5. World Labs — worldlabs.ai

Case study: [World Labs](https://basement.studio/showcase/world-labs). Full company-launch site debuting Marble, a generative world model producing editable 3D environments (Fei-Fei Li's company, $230M raised). Live site: [worldlabs.ai](https://www.worldlabs.ai). **The richest verified stack of the five**: bundle grep found `gsap` (64), `ScrollTrigger` (28), `SplitText` (3), plus `WebGLRenderer` (70), `ShaderMaterial` (44), and `@react-three` — i.e. GSAP scroll-driven timelines and split-text reveals orchestrating a React Three Fiber/shader scene, fitting for a product whose output is literally 3D worlds ("From pixels to worlds").

## basement's own conventions

Their own site ([basement.studio](https://basement.studio/), tagline "a digital studio & branding powerhouse making cool shit that performs") is open source at [github.com/basementstudio/website-2k25](https://github.com/basementstudio/website-2k25). Its [package.json](https://raw.githubusercontent.com/basementstudio/website-2k25/main/package.json) is instructive: **Next.js + TypeScript + Tailwind + Sanity** — the exact challenge stack — plus a heavy R3F layer (`three`, `@react-three/fiber`, `drei`, `rapier` physics, `@react-three/offscreen`), `motion`, `@use-gesture/react`, `zustand`, and `leva`. The site's initial HTML itself mentions WebGL and GSAP. Uppercase section headers ("SELECTED WORK", "WHAT WE DO", "CLIENTS"), blunt copy ("No shortcuts, just bold, precision-engineered work"), and "3D & Motion Design" listed as a core capability.

For scroll animation specifically they maintain [**@bsmnt/scrollytelling**](https://github.com/basementstudio/scrollytelling) ([docs](https://scrollytelling.basement.studio/docs)): a React library wrapping **GSAP ScrollTrigger** with declarative components — `Root` (creates the timeline + ScrollTrigger and provides context), `Animation` (appends a tween to the timeline), `Waypoint` (callback/tween at a labeled point), `Parallax`, and `ImageSequenceCanvas` — born, per their announcement, from "a bunch of websites that use scroll animations" and the recurring pains of doing ScrollTrigger inside React. This is the strongest public statement of how they think about scroll work: one scroll-scrubbed GSAP timeline per section, progress mapped 0–100, discrete tweens registered declaratively against it.

They also ship the [Basement Grotesque typeface](https://basement.studio/post/building-a-unique-website-for-basement-grotesque) (free, uppercase-forward grotesque) whose launch site is their aesthetic manifesto: giant uppercase display type, horizontal marquees, scroll-scrubbed type scaling, black-and-white with a single accent.

## Signature moves worth echoing in the challenge

These recur across the verified sites and their OSS, and all scale down honestly to a blog:

- **Scroll as the master timeline.** Their house pattern (codified in scrollytelling) is one pinned, scrubbed GSAP timeline per section rather than scattered one-shot tweens — e.g. a hero where title, rule lines, and metadata animate at staggered positions of a single ScrollTrigger. Source: [scrollytelling docs](https://scrollytelling.basement.studio/docs), verified live on [scale.com](https://scale.com/) and [worldlabs.ai](https://www.worldlabs.ai).
- **SplitText line/word reveals.** Both GSAP-verified client sites ship `SplitText`. Headings entering as masked line-by-line reveals (translate-y + clip, small stagger) is their default text entrance. A blog post title and section headings are the natural place for this.
- **Typography does the heavy lifting.** Huge uppercase grotesque display type, tight tracking, often scroll-scaled; marquee strips of repeating uppercase text as section dividers ([Basement Grotesque site](https://basement.studio/post/building-a-unique-website-for-basement-grotesque), their own homepage headers).
- **Grid-and-borders construction.** Visible 1px rules, boxed cells, index numbers and small uppercase mono metadata labels (dates, "01 / 04" counters) — the layout reads like a technical document. Cheap to do in Tailwind (`divide-*`, `border`) and instantly reads as them.
- **Monochrome plus restraint.** Black/white/near-black surfaces with at most one accent; motion contrast comes from timing, not color. Their most product-focused clients (vercel.com, cursor.com) show they deliberately dial animation down when content is the hero — a blog should sit closer to that end than to worldlabs.ai.
- **Hover states that feel mechanical, not floaty.** Color/background inversion on links and cells, underline wipes, image reveal on list-item hover. Easing character across their work is decisive: short durations, expo/quart-out ramps, no bouncy springs.
- **WebGL as garnish, where it earns its place.** Shaders/R3F appear when the client's product is visual (World Labs, ElevenLabs' generative Chladni imagery) — for a blog challenge, a single small canvas flourish (or none) is more on-brand than a gratuitous 3D scene.

Practical takeaway for the challenge: Lenis (or native + ScrollTrigger) smooth scroll, one scrubbed timeline for the hero, SplitText-style masked line reveals on headings, a marquee divider, 1px-border grid layout with mono uppercase metadata, inversion hovers, expo-out easing — and stop there.
