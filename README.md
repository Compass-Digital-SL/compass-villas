# Midula Villas (Compass Digital concept)

A scroll-telling landing page for a fictional courtyard-villa stay in Sri Lanka, built as a Compass
Digital portfolio sample. The visitor walks through the house door by door: the page pins and a CSS
3D camera moves through lime walls with doorways cut into them.

Live: https://compass-villas.vercel.app/

## Run locally

Static files, no build step.

```bash
python3 -m http.server 4173 --bind 127.0.0.1
# open http://127.0.0.1:4173/
```

## Test

```bash
npm test
```

Node's built-in test runner checks the HTML (headings, meta lengths, images, asset paths, empty
contact config, JSON-LD). CI runs the same on Node 20 and 22.

## Files

- `index.html`, `style.css`, `script.js`: the page. Contacts live in `CONFIG` at the top of `script.js`.
- `DESIGN.md`: tokens and design rules.
- `PROJECT-HANDOVER.md`: what to replace before a real launch.
- `CREDITS.md`: photos, fonts and libraries with licences.
