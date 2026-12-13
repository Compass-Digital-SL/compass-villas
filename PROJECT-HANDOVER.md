# Project handover: Midula Villas

Concept page for `Compass-Digital-SL/compass-villas`. Deployed from `main` on Vercel (team NUVIRA).

## Replace before a real launch

- Brand name "Midula" (proposed, not yet approved): `index.html` title, meta, JSON-LD, header, footer; `assets/og.jpg`; `assets/favicon.svg` is a neutral plan mark.
- Contacts: `CONFIG` at the top of `script.js`. WhatsApp, email, phone and address are Compass Digital's (WhatsApp/phone +94 76 365 1998, info@compassdigital.space, Colombo), so form enquiries go to Compass Digital. `CONFIG.instagram` stays empty until Compass Digital has a real profile link. Swap in the client's own details if a real business takes the page over.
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
