# Seed content extraction

Type: research
Status: resolved

## Question

From the Figma file (`docs/FIGMA.md`), transcribe everything editorial for the seed
dataset (`seed/production.ndjson`, per SYSTEM_DESIGN §5): every drawn post (title,
date, excerpt, categories, authors, cover image), the featured post's full body
(headings, paragraphs, lists, links, the attributed quote with name + role, inline
images), and the chrome copy (header nav, footer, hero heading, list heading, SEO
metadata strings). Download drawn images to `.scratch/02-content/assets/seed/`.
Where the design repeats placeholder posts, say so — the answer should state exactly
which distinct posts exist and what short bodies the non-featured ones need so the
set exercises every Portable Text feature.

## Answer

Extracted 2026-08-04 from Figma file `pJqx1DfFgQkw4cpPP173rt` via the Figma MCP
(`get_metadata` full-canvas sweep + `get_design_context` on the featured card
`19:1008`, body `150:209`, card rows `150:142`/`150:210`, nav `6:12754`, body image
`9:1622`, Main Button `19:1192`; footer from `get_metadata` on `19:874`; images via
`download_assets` on `19:993` and `9:703`, matched to cards by md5). A Starter-plan
rate limit interrupted mid-task; the run completed after the plan upgrade. Every
string below is verbatim from text nodes, not paraphrased.

### Distinct posts (8)

The design draws exactly eight distinct posts. Mobile repeats the desktop cards
with placeholder drift (dates flattened to "Jan 3, 2025", categories flattened to
Branding/Web Design on the imageless cards, New Digital HQ dated Feb 3 **2025**
instead of 2023) — desktop is the richer, internally consistent source, so seed
from desktop values.

| # | Title | Date | Categories | Cover | Where drawn |
|---|-------|------|-----------|-------|-------------|
| 1 | Creating Daylight - The Devex | Jan 3, 2025 (card) / June 7, 2024 (detail) | Development, Web Design | yes — tablet-glow photo (`garrett-butler-ZMCqXnOPWq4-unsplash`) | featured hero card + the full detail page |
| 2 | Shipping Ship: Behind the Particle Shader Effect for Vercel's Conf | Dec 3, 2025 | Development, Web Design | yes — "SHIP" typographic poster | grid row 1 |
| 3 | New Digital HQ: Part 1 | Feb 3, 2023 | Development, Web Design | yes — orange BSMNT [STUDIO] poster grid | grid row 1 + related row |
| 4 | Creating Daylight: The Shadows | Mar 26, 2025 | Branding, Web Design | yes — Daylight tablet on grass | grid row 1 + related row |
| 5 | GSAP & Next.js Setup: The BSMNT Way | Jan 3, 2025 | Branding, Web Design | no | grid row 2 (imageless card) |
| 6 | Navigating the Future Within the Next.js App Router | May 23, 2025 | Development, Web Design | no | grid row 2 |
| 7 | KidSuper World: Bringing Paints to Life With R3F | Dec 31, 2025 | Branding, Web Design | no | grid row 2 |
| 8 | Whatever It Takes to Craft a Brand - Even a Long Flight | Nov 1, 2021 | Web Design (only single-category card in the file) | yes — retro desk 3D render | related row on the detail page only |

Placeholder notes. The featured card and the detail page are the *same post* drawn
with two different dates (Jan 3, 2025 vs June 7, 2024) — pick one (June 7, 2024
keeps the detail page true) and note the drift. The featured card's excerpt is
lorem-grade boilerplate ("We're thrilled to unveil our latest advancement in gene
therapy, poised to transform the landscape of treatment for rare genetic
conditions.") and *differs* from the detail-page excerpt; seed the detail-page one
(the model has a single `excerpt`). Authors are drawn only on the detail page as
"Author X, Author X" — literal placeholders, so the seed needs two author documents
(e.g. real-feeling names) referenced by every post. The detail page's prev/next row
reads PREVIOUS "GSAP & NEXT.JS SETUP" / "SHIPPING SHIP" NEXT, and its related row
shows posts 8, 3, 4 — both consistent with computed (not editorial) behavior.
Categories drawn anywhere: exactly three — Web Design, Development, Branding
(matching the filter tabs).

### Featured post body, verbatim (Creating Daylight - The Devex)

Detail-page header: back link `← GO BACK`; title "Creating Daylight - The Devex";
meta row "June 7, 2024 · Author X, Author X" + category chips Web Design,
Development.

**Excerpt** (bold intro, `Desktop/GEIST SEMIBOLD 24`): "Discover how we enhanced
our development process for the Daylight project, from debugging tips to
performance boosts maintaining a clean codebase."

Body, in order:

1. Paragraph: "Welcome back to our Daylight blog series! If you liked our first
   post on creating those soft and warm shadows, hold on to your seat. In this
   second part, we will share with you how we enhanced our dev experience for the
   Daylight project. We'll talk about all sorts of topics, from the debugging
   experience to how we managed to keep the project smooth and clean, keeping an
   organized codebase. Let's dive in 🫡"
2. **Inline image** (`9:1622`, 1372×472 with a 1px `#E6E6E6`-cornered border):
   the same tablet-glow photo as the cover, cropped wide. Not a distinct asset.
3. **h2**: "About debugging"
4. Lead paragraph (semibold-24 style — the design gives body sections a bold lead;
   in Portable Text this can be a `strong`-marked paragraph or just a paragraph,
   builder's call): "If there's one golden rule we've learned, it would be to
   ensure quick and solid progress: you should STOP guessing. You need tools that
   give you detailed, quick, and accurate information to help you understand
   what's happening, confirming your suspicions or proving you wrong."
5. Paragraph (regular-16; repeats the lead then continues): "If there's one golden
   rule we've learned, it would be to ensure quick and solid progress: you should
   STOP guessing. You need tools that give you detailed, quick, and accurate
   information to help you understand what's happening, confirming your suspicions
   or proving you wrong. In Daylight, we had three main goals to achieve: WebGL
   Scene, Animations, and HTML + WebGL integration. To tackle these, we created a
   set of tools to meet our needs:"
6. **Bullet list**: "Debug state" / "Leva + Mousetrap debug hotkeys" / "Leverage
   the power of timeline visualization for animations"
7. **Attributed quote** — quote: "A basement studio isn't just a space—it's a
   sanctuary where raw ideas take shape, echoing louder than self-doubt. It's
   where creativity flows without limits, mistakes become lessons" (curly quotes
   in the design); attribution: "Marlon Pierce"; role: "Developer Engineer".
8. Paragraph: "We believe that the debugging experience could be better than
   console.log-driven development. It should also be thin enough to be your first
   fast alternative when facing an issue because, let's be honest, you'll always
   take the faster route in a rush. Our take here was to hide the debug state
   behind a ?debug param on the url, and a hook to listen to that state. This not
   only allows anyone to enable it without running the full dev environment but
   also enhances collaboration. Our designers can participate in the development
   process by tweaking Leva parameters, for example, making the final result even
   better."
9. **h2**: "Offscreen Canvas"
10. Lead paragraph (semibold-16) with the file's only **link annotation** — text
    "OffscreenCanvas API" → `https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas`:
    "The [OffscreenCanvas API] offers a way to detach the canvas context rendering
    steps from the main thread, resulting in significant performance boosts
    depending on your use-case. Or it leaves more room on the main thread reserved
    for magic, depending on how you see it 😉"
11. Paragraph: "We have a bunch of canvases for Image sequences, WebGL, and noise
    overlay. Some of them don't need to be document-synchronized, and some of them
    do. We needed a way to quickly set them up without caring about resizing,
    device pixel ratio, offscreen setup, and state management. React hooks are
    your friends here."

Below the body: prev/next row (PREVIOUS chip + "GSAP & NEXT.JS SETUP", "SHIPPING
SHIP" + NEXT chip), then "Related Posts" heading + three cards.

### Chrome copy

Header (`Desktop Nav Bar` `6:12754`): basement logo (SVG), links Showcase,
Services, People, Laboratory, Blog (active, `#FF4D00`), Ventures; Main Button
"CONTACT US". (Four extra hidden link slots exist in the symbol.)

Footer (`Desktop Footer` `19:874`): three link columns — **Website**: Home,
Services, Showcase, People, Blog, Lab; **Legal**: Terms of Use, Terms and
Conditions, Privacy Policy, Trust Center; **Connect**: X (Twitter), Instagram,
Github — plus the giant basement wordmark, "© basement.studio LLC 2026. All
rights reserved." and "Proud Member of SoDA" with a logo glyph. (Note the nav
says "Laboratory", the footer says "Lab".)

Blog index: hero heading "Research, insights, and the science behind building
brands & websites."; list heading "Knowledge Is Meant to Be Shared"; filter tabs
ALL POSTS / WEB DESIGN / DEVELOPMENT / BRANDING (uppercased); card CTA buttons
"READ MORE", featured CTA "READ FULL BLOG POST", pagination Main Button
"LOAD MORE". The Typekit frame also carries "SCROLL TO READ MORE ↓" as the mono
style specimen.

SEO/metadata: the only drawn artifact is the `OG` frame (`15:584`, 1200×630):
basement wordmark + "/ Challenge 2026" on black with orange ellipse glows —
export it as the OG image. No site title/description strings are drawn anywhere;
the `metadata` singleton should derive them from the hero line (e.g. title
"basement blog", description = the hero heading).

### Downloaded assets (`.scratch/02-content/assets/seed/`)

- `cover-creating-daylight-devex.png` (1920×1080) — featured cover **and** the
  detail body inline image (same file, different crop)
- `cover-shipping-ship.png` (1920×833)
- `cover-new-digital-hq.png` (1920×833)
- `cover-creating-daylight-shadows.png` (1822×901)
- `cover-whatever-it-takes.png` (1909×833)

Mapping verified by md5 against each card's image fill, not guessed.

### Seed prescription

Seed exactly the 8 posts above, 3 categories (Web Design, Development, Branding),
2 authors (stand-ins for "Author X, Author X"), and the 4 singletons (header,
footer, metadata, blog with `featured` → post 1). Post 1 carries the full body
above and alone already exercises every Portable Text feature. Give the other
seven short 2–3-block bodies so each feature also appears *outside* the featured
post and so no rendered detail page is empty; a minimal covering assignment:

- **Shipping Ship** (next of post 1): paragraph + **h2** + paragraph.
- **GSAP & Next.js Setup** (prev of post 1): paragraph + **bullet list** (e.g. the
  three setup steps).
- **New Digital HQ: Part 1**: paragraph + **link** annotation to an external URL
  (e.g. basement.studio).
- **Creating Daylight: The Shadows**: paragraph + **attributed quote**
  (quote/attribution/role) — sibling post of the featured, so the series feels real.
- **Whatever It Takes to Craft a Brand**: paragraph + **inline image** (reuse its
  own cover asset as the body image, exactly like the featured post reuses its
  cover).
- **Navigating the Future Within the Next.js App Router** and **KidSuper World**:
  plain paragraphs only — these two are also the no-cover-image cards, keeping
  the "card degrades gracefully" path and the plain-body path both exercised.

Dates as tabled (resolve post 1 to June 7, 2024); category assignments as tabled
give every category ≥2 posts, so every filter tab and the related-posts
computation have data to chew on.
