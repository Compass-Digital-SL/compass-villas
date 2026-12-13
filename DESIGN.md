---
brand: Midula Villas (proposed name, Compass Digital concept)
colors:
  ground: "#EDE8DE"        # pale limestone, page background
  raised: "#F6F3EC"        # panels, form, plan marker
  shade: "#E2DCCF"         # stage backdrop, stay band
  hairline: "#D3CCBD"
  wall-jamb: "#D7CFBE"     # the reveal inside each doorway
  text-primary: "#24261C"
  text-secondary: "#4F5342"
  text-muted: "#676A58"    # 4.55:1 on ground
  accent: "#5E6B33"        # olive, buttons and the plan marker
  accent-deep: "#4E5A27"   # hover
  sage: "#C9CDB0"
  sage-soft: "#DDE0CB"
  on-accent: "#FBF9F4"     # 5.8:1 on accent
  error: "#9A3B2A"
  footer: "#2A2D21"
typography:
  display: { family: "Instrument Serif", weight: 400, size: "clamp(2.75rem, 1.6rem + 4.4vw, 5.75rem)", line-height: 0.98, tracking: "-0.015em" }
  h2: { family: "Instrument Serif", weight: 400, size: "clamp(2.25rem, 1.5rem + 2.8vw, 4rem)", line-height: 1.02 }
  h3: { family: "Instrument Serif", weight: 400, size: "clamp(1.5rem, 1.25rem + 0.8vw, 1.875rem)", line-height: 1.12 }
  lead: { family: "Hanken Grotesk", weight: 400, size: "clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem)", line-height: 1.5 }
  body: { family: "Hanken Grotesk", weight: 400, size: "1.0625rem", line-height: 1.6 }
  caption: { family: "Hanken Grotesk", weight: 400, size: "0.875rem" }
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96, 144]
radius: { control: 8, card: 14, panel: 18 }
motion: { quick: 160ms, base: 280ms, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scrub: "none / sine.inOut holds" }
breakpoints: { phone: "<768px", tablet: "768-1023px", desktop: ">=1024px" }
---

# Midula design notes

**Product.** A concept for two lime-washed courtyard villas in the hills of southern Sri Lanka,
each booked whole by one family or group.

**Character.** Unhurried, shaded, lime-washed.

**World.** Walking through a courtyard house: gate, stepping stones, courtyard tree, a cool room,
the window to the hills. Tropical modernism, thick walls and openings cut into them.

**Moment.** The hero doorway and the pinned walk. Everything else is quiet limestone and hairlines.

**Signature.** A thin-line floor plan that marks the room you are standing in.

## 3D and scroll story

- 3D technique: CSS 3D depth planes. Each room is a lime wall with a doorway cut by a CSS mask, a
  darker jamb plane 70px behind it (the reveal), and a photograph 520px behind the door.
- Scroll story: depth layers. The section pins and the camera (`translateZ`) walks through four
  doorways with a short hold at each. The current room's text and the plan marker change with it.
- Hero: photographic hero with depth planes (wall and doorway on the right, pool court behind),
  stepping in once on load and shifting slightly with the pointer on desktop.
- Reduced motion, missing CSS mask support or a low-power phone: no pinning; the rooms are plain
  stacked sections with photographs.

## Do

- Keep one accent (olive) and use it for actions and the plan marker only.
- Let photographs appear only through openings in the wall in the story.
- Write headings as a noun plus what it feels like.

## Don't

- No glass, glows, gradients on text or surfaces beyond the soft daylight on the walls.
- No reviews, ratings or invented facts; sample data is labelled where it appears.
- Don't reuse Instrument Serif as the display face on another Compass Digital page.

## Gallery ring (added 2026-12-13)

Between "Two houses" and "Staying", six stock photos of real Sri Lankan villas sit on a CSS 3D
cylinder (`rotateY(i × 60°) translateZ(r)`, back faces hidden). On screens 768px and wider with
motion allowed, the section pins and scrolling turns the ring one card at a time (snapped); the
visitor can also drag it or use the arrows, and the front photo opens in a `<dialog>` lightbox.
Below 768px, with reduced motion, or without 3D support it is a horizontal scroll-snap strip with
the same arrows and lightbox. Captions say the photos show other properties, not Midula.
