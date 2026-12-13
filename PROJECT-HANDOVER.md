# Project handover: Midula Villas

Concept page for `Compass-Digital-SL/compass-villas`. Deployed from `main` on Vercel (team NUVIRA).

## Replace before a real launch

- Brand name "Midula" (proposed, not yet approved): `index.html` title, meta, JSON-LD, header, footer; `assets/og.jpg`; `assets/favicon.svg` is a neutral plan mark.
- Contacts: `script.js` lines 3-9, `CONFIG.whatsapp`, `CONFIG.email`, `CONFIG.phone`, `CONFIG.address`, `CONFIG.instagram` (all empty, shown as "to be added").
- Photographs: all seven images in `assets/img/` are free-licence stock reused from other Compass Digital concept pages (see `CREDITS.md`). A real villa needs its own photos of the gate, courtyard, rooms and view.
- House listing: `index.html`, section `#houses` (marked `data-sample`): house names, bedrooms, sleeps, pools.
- Stay notes: `index.html`, section `#stay` (marked `data-sample`): cook, airport pick-up and other services are illustrative.
- Location wording "hills of southern Sri Lanka": `index.html` hero and meta.
- Canonical and Open Graph URLs: `index.html` head, `robots.txt`, `sitemap.xml` if a custom domain is added.

## How the page works

- `script.js` builds two depth rigs from `.plane` elements (`data-z` is depth in px). GSAP
  ScrollTrigger pins `.walk-pin` and tweens the camera; a ticker renders only while on screen.
- Without JS, under reduced motion, without CSS mask support, or on low-power phones, the walk is
  shown as stacked rooms with photographs.
- The form builds a message and offers WhatsApp and email links; nothing is sent by the page.
