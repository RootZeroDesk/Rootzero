# Root Zero — Website

A four-page, motion-led portfolio site for **Root Zero**: human-made resumes, websites, and social media management. Built as plain HTML, CSS, and vanilla JavaScript — no frameworks, no build step, no external requests.

## Open it

Double-click `index.html`, or serve the folder with any static server.

```
Root-Zero-Website/
├─ index.html        Home — hero, the gap, services, sample work, why humans, process, CTA
├─ services.html     Resumes · Websites · Social · Add-ons (no prices shown)
├─ why-us.html       Why hire humans over generic AI + honest numbers + AI policy
├─ contact.html      Brief form, how it works, FAQ
└─ assets/
   ├─ css/base.css   Tokens, header, cursor, hero stage, footer, shared components
   ├─ css/home.css   Home sections (gap cards, service cards, showcase, process)
   ├─ css/pages.css  Inner pages (service details, versus, principles, contact) + responsive rules
   ├─ js/main.js     All interactions
   └─ fonts/         Self-hosted Instrument Serif + Manrope (woff2)
```

## What moves

- **Page transitions** — a lime veil slides up on entry and covers the screen before navigating to another page.
- **Hero** — staggered line reveals, floating layered cards (résumé, browser, social grid), soft parallax on mouse move, and a scroll-linked fade.
- **Text animations** — section headlines split into words and rise in sequence when scrolled into view.
- **Cards** — scroll reveals with stagger, 3D tilt + spotlight on service cards, lift on showcase/gap/process cards.
- **Cursor** — custom dot + trailing ring (desktop, fine pointer only), grows on links, shows "View" on service cards, hides on text fields.
- **Marquee** — tilted lime ticker between hero and gap section.
- **Header** — shrinks and blurs on scroll, active link indicator, scroll-progress bar, full-screen mobile menu with staggered links.
- **Services page** — sticky sub-nav with active-section highlighting.
- **FAQ** — accessible accordion, one item open at a time.
- **Reduced motion** — `prefers-reduced-motion` disables transitions, reveals, cursor, and parallax.
- **No-JS fallback** — content stays visible without JavaScript.

## Before going live — replace these placeholders

| Placeholder | Where |
|---|---|
| `hello@rootzero.studio` | Footer, mobile menu, contact page, form `mailto:` in `assets/js/main.js` |
| `@yourbrand` / `yourname.studio` | Sample mockups in hero and showcase |
| `Aarav Mehta` sample resume | Clearly marked `SAMPLE`; fictional person used as a layout example |
| "Discord & WhatsApp on request" | Footer + contact cards — swap in real handles/numbers when ready |
| Working name, tagline, footer | Confirm final brand name before public launch |

## Brief form

The contact form is **front-end only** (a design demo). On submit it validates the fields and opens the visitor's email app with the brief pre-filled, addressed to `hello@rootzero.studio`. To collect submissions directly, connect it to a form backend (for example a serverless function, Formspree, or Netlify Forms) and remove the `mailto:` redirect in `initForm()` inside `assets/js/main.js`.

## Deliberate choices

- **No prices** anywhere on the site — scope and fee are confirmed after the brief.
- **Cautious claims** — ATS-friendly, recruiter-readable, NDA-aware handling; no interview, ATS-score, or growth guarantees. Stats shown are factual to the studio (3 tracks, 4 founders, 0 monthly hosting fees on static builds, 1:1 access).
- **Self-hosted fonts and inline SVG** — the site works offline and loads no third-party scripts or trackers.
- **Root Zero's own offer** — the site deploys as a static site, so it can live on Cloudflare Pages or Vercel for free.
