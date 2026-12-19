# Root Zero — Website

A four-page, motion-led studio site for **Root Zero**: human-made resumes, websites, and social media management. Built as a **React 19 + Vite** single-page app with **GSAP** motion and **three.js / WebGL** shader backdrops, on top of the original vanilla CSS design system. No third-party requests at runtime — fonts, icons, and shaders are all self-hosted.

## Run it locally

Requires Node.js 20+.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

On Windows PowerShell where `npm.ps1` is blocked by execution policy, use `npm.cmd` instead.

## Routes

| Route | Page |
|---|---|
| `/` | Home — hero, the gap, services, sample work, why humans, process, CTA |
| `/services` | Resumes · Websites · Social · Add-ons (no prices shown) |
| `/why-us` | Why hire humans over generic AI + honest numbers + AI policy |
| `/contact` | Brief form, how it works, FAQ |

Old static URLs (`/index.html`, `/services.html`, `/why-us.html`, `/contact.html`) redirect to their clean equivalents — via `vercel.json` in production, and via React Router for any direct hits.

Deep links such as `/services#websites` are handled on the client: the app scrolls to the matching section after the route swaps in.

## Project layout

```
Root-Zero-Website/
├─ index.html                 Vite entry (head meta, favicon, root mount)
├─ vercel.json                SPA rewrites, clean URLs, legacy 301s
├─ vite.config.js
├─ public/
│  └─ favicon.svg             Inline-style brand favicon
└─ src/
   ├─ main.jsx                React root + stylesheet imports
   ├─ App.jsx                 Routes (clean URLs + legacy redirects)
   ├─ components/
   │  ├─ Layout.jsx           Header, mobile menu, footer, page veil, scroll progress
   │  ├─ Cursor.jsx           Custom dot + trailing ring
   │  ├─ BriefForm.jsx        Front-end brief form (mailto hand-off)
   │  └─ WebGLBackground.jsx  three.js ShaderMaterial backdrop
   ├─ lib/
   │  └─ pageAnimations.js    GSAP page choreography (per route)
   ├─ pages/                  Home, Services, WhyUs, Contact
   ├─ styles/
   │  ├─ base.css             Tokens, header, cursor, hero, reveal, footer (original design system)
   │  ├─ home.css             Home sections (original)
   │  ├─ pages.css            Inner pages + responsive + reduced-motion rules (original)
   │  └─ effects.css          GSAP hand-over rules + WebGL layer positioning
   └─ fonts/                  Self-hosted Instrument Serif + Manrope (woff2)
```

## What moves

- **WebGL backdrops** — every hero, inner-page hero, and CTA panel sits on a three.js full-bleed shader: a domain-warped fbm field in ink / forest / lime / clay that drifts over time and leans toward the pointer. One draw call per canvas; paused when off-screen or when the tab is hidden; DPR capped at 1.5; renders a single calm frame for `prefers-reduced-motion`; falls back silently to the CSS gradients when WebGL is unavailable.
- **Theme switcher** — a slim left-gutter rail offers Forest, Ocean, Dusk, and Violet palettes, recoloring the site and smoothly transitioning the shader's fluid colors. The selection is stored locally and applied before the React app loads.
- **Page transitions** — a lime veil covers the screen with GSAP before the router swaps pages, then lifts on the new route while the hero intro starts. Same-page hash links keep the native smooth glide.
- **Hero** — GSAP timeline for the staggered headline lines, floating layered cards (résumé, browser, social grid), chips and scroll cue; pointer-driven 3D tilt and layered parallax via `gsap.quickTo`; scroll-linked fade and drift via ScrollTrigger.
- **Split headings** — section headlines split into masked words and rise in sequence with stagger, triggered once on scroll.
- **Cards** — scroll reveals with stagger groups, 3D tilt + spotlight on service cards, lift on showcase / gap / process cards.
- **Magnetic buttons** — `.magnetic` calls-to-action ease toward the pointer with `gsap.quickTo` and spring back with an elastic settle.
- **Proof numbers** — count up (or pop in for `1:1`) when scrolled into view.
- **Marquee** — tilted lime ticker driven by a GSAP loop; speeds up with scroll velocity, reverses on fast upward scroll, pauses on hover.
- **Cursor** — custom dot + trailing ring (desktop, fine pointer only), grows on links, shows a label on `[data-cursor]` cards, hides on text fields.
- **Header** — shrinks and blurs on scroll, active link indicator, scroll-progress bar, full-screen mobile menu with staggered links.
- **Services page** — sticky sub-nav with active-section highlighting via IntersectionObserver; deep links scroll under the sticky bars.
- **FAQ** — accessible accordion, one item open at a time.
- **Reduced motion** — `prefers-reduced-motion` skips GSAP intros, tilt, parallax, counters and the marquee loop, hides the veil and cursor, and keeps WebGL as a still frame; all content stays visible.
- **No-JS fallback** — the original CSS hides reveal elements until JS runs; with JS disabled, content is still present in the built HTML shell only as the React mount point, so JS is required for content (the trade-off for moving to React).

## Before going live — replace these placeholders

| Placeholder | Where |
|---|---|
| `rootzero.desk@gmail.com` | `Layout.jsx` (footer, mobile menu), `BriefForm.jsx` (`mailto:` hand-off) |
| `@yourbrand` / `yourname.studio` | Sample mockups in hero and showcase (`Home.jsx`) |
| `Aarav Mehta` sample resume | Clearly marked `SAMPLE`; fictional person used as a layout example |
| "Discord & WhatsApp on request" | Footer + contact cards — swap in real handles/numbers when ready |
| Working name, tagline, footer | Confirm final brand name before public launch |

## Brief form

The contact form is **front-end only** (a design demo). On submit it validates the fields and opens the visitor's email app with the brief pre-filled, addressed to `rootzero.desk@gmail.com`. To collect submissions directly, connect it to a form backend (for example a serverless function, Formspree, or Netlify Forms) and replace the `mailto:` hand-off in `src/components/BriefForm.jsx`.

## Deploying

The repo is ready for **Vercel**: import the repository and keep the defaults (framework preset **Vite**, build command `npm run build`, output directory `dist`). `vercel.json` supplies the SPA rewrite so every clean URL resolves to `index.html`, plus permanent redirects from the old `.html` pages.

Any other static host works too, as long as unknown paths fall back to `/index.html` (for example Netlify `_redirects` or Cloudflare Pages SPA mode).

## Deliberate choices

- **No prices** anywhere on the site — scope and fee are confirmed after the brief.
- **Cautious claims** — ATS-friendly, recruiter-readable, NDA-aware handling; no interview, ATS-score, or growth guarantees. Stats shown are factual to the studio (3 tracks, 4 founders, 0 monthly hosting fees on static builds, 1:1 access).
- **Self-hosted fonts and inline SVG, shaders included in the bundle** — the site loads no third-party scripts, fonts, or trackers.
- **Root Zero's own offer** — the site builds to plain static files, so it can live on Vercel or Cloudflare Pages for free.
