# Kontorship: creative masterplan and prompt pack

For the team taking over the visual layer of kontorship.com: an art director who leads, a photographer and image-maker, a web motion engineer, and a visual artist for iconography and the brand page. Written 2026-12-04 by the main build session. It sits above `docs/visuals-brief.md` (the binding spec for every picture, film and the cloth) and `docs/visuals-retakes.md` (the retakes already asked for). Where this document and `DESIGN.md` disagree, `DESIGN.md` wins until the owner approves a change.

---

## 1. The brief in one page

**What Kontorship is.** A buying alliance for independent European freight forwarders. Members pool their ocean-freight volume and buy as one: better rates, reliable space, time to pay. They keep their company, their brand and their customers. The name is the Hanseatic *Kontor* (the League's trading posts abroad: London, Bruges, Bergen, Novgorod) plus *ship*, as in partnership.

**Who must believe it.** Owner-managers of 10 to 200 person forwarding firms in the UK, Germany, the Netherlands, the Nordics and Switzerland. Sceptical, practical, allergic to hype, used to networks that promise and do not deliver. They decide in one screen whether this is serious.

**The bar.** Better than maisa.ai, parloa.com, gozauber.com and taktile.com. The best B2B freight site in the world, and a Site of the Day on craft alone. "A private bank, or a fine publisher", never "a logistics startup".

The owner set desktop as the primary experience on 5 December. Make the composition and the first hover work at ordinary laptop reading distance. The phone edition can simplify detail while preserving the story and a usable touch interaction. The current review target and release criteria are in [the commission](creative-goal.md).

**The concept, already built: "One evening in the harbour".** The page is one evening in one northern port. Every picture is a few minutes later than the one before it. The paper is the sky; the night is the harbour's water. Amber appears only as lamplight. One physical object, an undyed wool cloth held at four posts (the four Kontore), carries the name.

**What exists today** (served locally at http://127.0.0.1:4400/; the source is this repository):
- Two grounds: paper `#f3efe6` and harbour night `#1f2a36` (sampled from K11's water). Night falls under the four gains (carried by the quay picture's water), for the cloth section, and at the footer.
- Newsreader (display, deck, one italic line) and Switzer (text and interface). H1 84 px at 1440, H2 48 px.
- The finished colour set K01 to K12, the round-3 cloth (judged 8.5 and 8 out of 10), headings that rise line by line, a nav that follows the ground, lamps that come on once.
- QA scores of the last full review: 7.4 out of 10 from a blind critic before the night grounds, the larger H1 and the new cloth. The job of this team is the jump to 9.

**What holds it below 9 today** (from three independent reviews):
1. The lamplight story never visibly happens: the hero's lit takes look the same as the dusk takes.
2. K04, the quay band, breaks the set (the ship sits on the quay, the water is too blue, it is brighter than the hero).
3. The middle of the page is text with few images; type is never used as an image.
4. There is no iconography and no small-scale graphic language; maisa.ai has both.
5. The cloth still owes two small fixes and its device test.

---

## 2. What maisa.ai teaches, and where we go further

Studied on 2026-12-04 (screens in `.shots/ref-maisa/`). maisa.ai is a Framer site: white sections alternating with a deep green ground, a serif for headlines and a grotesk for text, cinematic full-bleed photographs and short video loops, small geometric glyph clusters beside every section title, a sticky stack of section headers in the deep part, a logo ticker, a fan of tilting 3D cards, and a footer that slides up from beneath.

| maisa.ai does | We already do, or will do better | We will not do (and why) |
|---|---|---|
| Two grounds, white and deep green, changed with hard cuts | Two grounds, paper and harbour night, where a picture carries the change (the quay water flows into night; K11 is the footer's night). Crisp edges only where no picture meets the change | Plain colour fades between grounds: they read as a grey haze |
| A glyph cluster beside each section title | An iconography system drawn from our own mark and our own idea (section 6) | Generic sparkles, stars, AI glyphs, compasses, anchors, ship wheels |
| Full-bleed cinematic photos and video | One evening, one grade, pictures that melt into the page; one film that turns the lights on | Stock-looking people, testimonials, client logos (we have no members yet and never invent them) |
| Sticky stacked section headers | Headings that rise line by line once, then stay still | Pinning and scroll-scrubbed timelines (the never list) |
| Logo ticker, tilting card fan, looping card videos | One loop on the whole page: the cloth breathing | Marquees, 3D gimmicks, more than one loop |
| Big numbers ("100%") | Type used as an image, once, with our own words | Counters, invented metrics, percentages (not cleared) |

**The principle that beats maisa:** maisa decorates each section; we tell one evening. Every new asset must answer "what minute of the evening is this, and what does it prove about buying together?"

**Owner’s reference, 5 December 2026.** Study what the visitor learns on hover. At a 1440 px viewport, Maisa’s Engineering & Infrastructure panel opened from 239 to 717 px and revealed its heading and use cases inside the photograph. For Kontorship’s direction proof, let a forwarder follow a booking into collective purchasing while their customer relationship stays visible at its own post. Judge the graphic at rest, under the pointer, by keyboard and on first touch. [Maisa](https://maisa.ai/) · [Measured design and motion study](maisa-design-study.md)

---

## 3. The team, and who decides

| Role | Owns | Hands to | Approval |
|---|---|---|---|
| Art director (lead) | The whole visual layer: continuity of the evening, the grade, framing, motion principles, iconography direction, the brand page's look. Writes nothing into the code | Everyone below; the owner for approvals | Owner |
| Photographer and image-maker | Every still and the film plates: retakes, new frames, the grade, provenance | Art director, then delivery | Art director, then owner |
| Web motion engineer | How things move in the browser: the hero light and film, the cloth's last fixes and its device test, transitions, interaction states | The build session (Claude), which owns the code | Art director for feel; the gates for numbers |
| Visual artist | Iconography, the four-point mark family, the brand page's construction plates, the share images | Art director | Art director, then owner |

**How work enters the site (owner's rule, 2026-12-04).** Image-makers deliver files only, into `src/assets/pictures/` with a new take number, never overwriting a take. Nobody but the build session edits components, styles, data or `DESIGN.md`. The motion engineer works in a sandbox (`.shots/v2-cloth/` shows how: a proof page built from the site's own markup) and hands over a proof plus measurements; the build session ports it. Every new idea is shown to the owner as a rendered proof before it is built.

---

## 4. The masterplan

### Phase 0: absorb (2 days)
- Read `DESIGN.md` (all of it, including the owner's decisions 1 to 12 and the never list), `docs/visuals-brief.md`, `docs/visuals-retakes.md`, `AGENTS.md`.
- Walk the page at 1440 and on a phone, with reduced motion on and off. Read the three QA reports in `.shots/v2-build/qa1-critic/`, `qa1-fidelity/`, `qa2-critic/` and the cloth judges' notes in `.shots/v2-cloth/judge-*/`.
- Art director writes one page: "the evening, minute by minute", placing every existing and planned frame on a timeline from the hero's dusk to the footer's night.

### Phase 1: direction proofs (1 week)
Three routes for each open question, rendered on the real page (inject into the built site, never into the source), shown to the owner side by side, one recommendation each:
1. **Iconography** (section 6): three routes for the glyph system.
2. **Type as image**: three ways to give one sentence the full width once (candidates: "Until now, the only way to get that scale was to sell your company." or "Kontor plus ship, as in partnership."). Newsreader Display, at most one per page, never animated beyond the line rise.
3. **New frames for the middle of the page** (section 5, N1 to N3): framing studies at thumbnail level before any final render.
4. **The hero's light**: three treatments of the lit take (how many lights, how warm, the film's end frame), on the real hero.

### Phase 2: production (2 weeks)
- Retakes first, in this order: K01 and K02 lit takes, K04, K11, K12, S1 (`docs/visuals-retakes.md`).
- Then the approved new frames, the film M0 v2, the icon set, the brand page plates.
- Motion engineer in parallel: the cloth's two fixes and the selvedge lamp, the device test, then any approved transition work.

### Phase 3: integration and QA (1 week)
- The build session wires every delivery and runs the gates: `npm run build`, the awwwards audit, `npm run check:design` (nine gates), astro check, WebKit, 320 px reflow, forced colours, reduced motion, no JavaScript.
- A blind desktop critic pass (awwwards Phase 4) and a fidelity pass including phone. The commission sets the score thresholds. The art director and the owner review the rendered work for sign-off.

### Acceptance, for every asset
- Belongs to the evening at its minute, in the grade (`node .shots/v2-pictures/check-grade.mjs`), lamps at most OKLCH chroma 0.11.
- Text over it holds 4.5:1 against the worst pixel behind it (gate G6).
- Within budget: hero AVIF under 80 KB at 1x desktop, any other picture under 120 KB as served, the page under 2.5 MB at 2x with the film.
- Honest: no people, no invented members, customers, places or numbers, nothing legible that was not written by us.

---

## 5. Photographer and image-maker: the prompts

The full spec for every existing frame (K01 to K12, S1, M0, C1, G1) is `docs/visuals-brief.md`; its master grade paragraph, continuity bible and acceptance list apply to everything below. Deliver as section 0 of that brief says, with `PROVENANCE.md`.

### The master prompt (prepend to every frame)
> Editorial colour photograph, one evening in a northern European container port, shot on a medium-format camera with a 50 mm or 80 mm lens, locked off, no tilt. The light is the last of dusk going into blue hour: a pale rose and oat sky high up, cooling to slate and deep harbour navy near the water. Atmosphere: a faint coastal haze that softens distance, never smog. Colour: restrained and true, desaturated except where a lamp burns; lamps are small, warm, and few. Film-like tonality, gentle highlight roll-off, deep but open shadows, fine natural grain, no HDR, no bloom, no lens flare. No people anywhere. No readable text, logos, flags or company names; container sides are weathered and anonymous. Calm, expensive, quiet: a frame from a European art film, not a stock photo or a render.

### Retakes (already asked for; full notes in `docs/visuals-retakes.md`)
- **K01 / K02 lit takes:** same master, pixel-registered; 6 to 12 warm points (bridge windows, deck floods, masthead) that read at 1x on a ship 520 px wide, with faint warm reflections under the hull.
- **K04 quay band:** the ship afloat alongside, real water with soft reflections, the hero's grey-teal water deepening to night `#1f2a36` in the lowest 30 %, exposure a stop under the hero, ship-to-shore A-frame cranes; the lit take turns on quay lamp heads, crane floods and bridge windows.
- **K11:** skyline 100 to 120 px tall at 1440. **K12:** calm water in the lowest 30 %. **S1:** the wordmark in ink in the sky, 1200 by 630, under 120 KB.

### New frames, proposed for Phase 1 (owner to approve before any final render)
The middle of the page (the gains on night, "What Kontorship is not", "How joining works") is text-led. These frames would bring the evening through it without implying anything that has not happened:

**N1. Lashing, at night (for the night block under the gains, optional thin band).**
> [master prompt] Extreme close detail, full-bleed band 5:2: steel lashing rods and turnbuckles holding the corner castings of two stacked containers together, wet with evening dew, seen at eye level in deep blue-hour light. One distant quay lamp makes a single warm highlight along one rod; everything else is navy steel and shadow. The lower third falls into near-black navy so it can melt into the page's night ground (#1f2a36). Shallow depth of field, the background a soft field of dark, out-of-focus containers. Quiet, tactile, a metaphor for things held together.

**N2. The letter (for "How joining works", a small plate, 4:5).**
> [master prompt] Interior, the same harbour office as K08 a little later: a single sheet of heavy cream paper lies on a dark wooden desk under the warm pool of one desk lamp, a fountain pen beside it, the window behind showing the harbour at blue hour, out of focus, with two crane lights. The paper is blank or its lines are unreadable soft grey bars; no letterhead, no signature, no logo. The lamp is the only warm light in the frame. Seen from slightly above, calm and still.

**N3. Bruges, the exception (for the cloth section, an optional archival texture behind nothing, only for the brand page).**
> Public-domain engraving or map detail of medieval Bruges from a museum or library collection with an open licence, scanned at high resolution, toned to the paper (#f3efe6) and ink (#1d1a16) only. Record source URL and licence in `src/data/site.ts`. Never generated: historical images come from real sources only.

**N4. The film, M0 v2 (hero).**
> One locked-off shot, 6 seconds at 24 fps, from the K01 master. Nothing moves but the water's slow surface and the lights: over the last 2.4 seconds the ship's bridge windows, deck floods and masthead light come on in a natural order (bridge first, then the deck, the masthead last), each with a soft rise, not a blink. The final frame is pixel-identical to the new K01 lit take. No camera move, no zoom, no ship movement. Deliver 2560 by 1138 AV1 and H.264, and a 1080 by 1920 phone version from K02.

---

## 6. Visual artist: iconography and the four-point mark

maisa.ai sets a small glyph cluster beside each section title. Kontorship needs its own small-scale language, and it already has the seed: **the four posts**. The cloth is held by four points in compass relation (Bergen north-west, Novgorod north-east, London south-west, Bruges south-east). Four points around a square is also the k-square's own frame.

### The brief
> Design a family of small marks (12 to 32 px) for kontorship.com built from one rule: four points at the corners of a square, in compass relation, drawn with the geometry of the Kontorship k-square mark (its proportions, its stroke weight at small size, its 45-degree cut). Each mark is a different state of the same four points: all four held (the alliance); one point lit (a Kontor, a member); four points joined by a fine thread (a lane, a shipment); a point travelling along the thread (moving freight); the square drawn closed (a seat, an agreement); a point outside the square (the applicant). Ink on paper and paper on night; amber only for the one lit point, only where the page allows an amber at rest (one per screen). They must read at 12 px, look engraved rather than drawn on a computer, and sit beside a Newsreader heading as naturally as a printer's ornament. No anchors, ship wheels, compasses, globes, chains, handshakes, sparkles, stars or arrows-as-decoration.

### Deliverables
- The family: 8 to 12 marks as SVG on a 24 px grid with 1.5 px strokes at 1x, optically corrected at 12, 16, 24 and 32 px, each in ink and paper versions.
- Where each one lives on the page (section headings, the joining steps, the lanes card, the form's states, the 404), placed on the real page as a proof; three routes in Phase 1:
  1. **Engraved:** fine strokes, the feel of a merchant's mark (*Hausmarke*) cut into a seal, but never a seal.
  2. **Typographic:** marks drawn as if part of Newsreader's ornaments, sitting on the cap height.
  3. **Kinetic:** the same marks with one motion each (a point lighting, a thread drawing) in the page's ladder (480 ms draw, 2400 ms light).
- Interface icons in the same hand: arrow, chevron, external link, close, play and pause (for the film), copy, check.
- The favicon set and the app icon from the k-square (the k white in the ink square), 16 to 512 px, plus a mask icon.

---

## 7. Web motion engineer: the brief

Stack: Astro (static), CSS, GSAP and OGL (WebGL 2) only; any new library is ask-first. Motion vocabulary (binding): one house ease `cubic-bezier(.14,.875,.33,.915)`, one light ease `cubic-bezier(.45,0,.25,1)`, durations 110 / 260 / 480 / 1120 / 2400 ms, the cloth's breath 7 s. Never: parallax, pinning, scroll-scrubbed timelines, smooth scrolling, Ken Burns, marquees, cursor followers, counters, loaders, loops other than the cloth. Reduced motion: opacity only, 200 ms, the light shown lit, the cloth as its still.

### The prompt
> You are the motion engineer for kontorship.com, a calm editorial page that tells one evening in a harbour. Your craft is the opposite of spectacle: every movement is light coming on, cloth taking weight, or a line of type arriving, once. Work in a sandbox proof built from the site's own markup (see `.shots/v2-cloth/a3-final/lab/make-proof.mjs`), measure everything (frame-exact captures with a fake clock, mean-luma change per gesture, fps and GPU time on real phones), and hand over a proof, its numbers and a short port note. Your first tasks, in order:
> 1. **The cloth's last fixes** (`src/scripts/cloth.ts`, `name-cloth.ts`; judges' notes in `.shots/v2-cloth/judge-*/round3-pass1/`): round the wake's shade cap so it never draws a straight or stepped edge; give Bruges a pull as legible as the other three; make the amber selvedge come on once as the cloth arrives (2400 ms, the light's curve), as a lamp on the night ground; retarget `scripts/cloth-still.mjs` to this engine and re-render C1.
> 2. **The device test**: a mid-range Android (Pixel 6a class) and an iPhone 12/13 class, with `.shots/v2-cloth/device/` (README inside). Pass marks: the arrival at 60 fps, 3 ms GPU and 2 ms script per frame, the bake under 50 ms. Use the levers in the round-2 brief if it fails.
> 3. **The hero's light with M0 v2**: the film plays once on fast connections and ends on the lit take; the stills crossfade otherwise; the swap from still to film never blinks or shifts tone.
> 4. **The icon motions** approved in Phase 1 (a point lighting, a thread drawing), within the ladder.
> 5. **One idle breath for the page**, if the art director wants it: the cloth is the page's only loop; anything else that moves at rest needs the owner's yes.

---

## 8. Art director: the prompt

> You lead the visual layer of kontorship.com for an owner whose bar is "better than maisa.ai, parloa.com and gozauber.com, the best B2B freight site in the world". The site is built and calm; your job is to make it unforgettable without making it louder. Own the evening: place every frame on one timeline from dusk to night and hold every maker to it. Hold the grade, the framing in percent, the melts, the two grounds and the one amber. Judge every asset at 1x on a laptop and on a phone, next to the type, never alone. Say no to anything that a sceptical forwarder would read as a startup trick. Run Phase 1 as three routes and one recommendation per question, rendered on the real page. Sign off nothing that fails the gates, and nothing the owner has not seen.

---

## 9. The brand page (kontorship.com/brand), for later

The owner wants a brand page at `/brand` that reads like a final deliverable from a top agency to sceptical founders: the logo, the colours, the values and the story. Content may come from the owner's brand strategy document (cleared for this page only; no prices, percentages, product names, parent company, trademark or domain strategy). The visual identity on it is today's, not the document's: the k-square and wordmark, paper and night, ink, amber as lamplight, Newsreader and Switzer. Assets the visual artist prepares for it: logo construction drawings and clear space, a minimum-size and misuse sheet, colour plates with the measured contrast pairs, a type specimen, the icon family, the four-point mark's rules, and motion principles shown as short loops (exported as video, not built as loops on the page). Proof before build.

---

## 10. Files and references

- Binding: `DESIGN.md`, `AGENTS.md`, `docs/visuals-brief.md`, `docs/visuals-retakes.md`.
- Grade: `.shots/v2-pictures/kontorship-grade-v2.cube`, `apply-grade.mjs`, `check-grade.mjs`.
- The page: `npm run build`, then `node .claude/skills/awwwards/scripts/serve.mjs dist --port 4400`.
- Cloth: `.shots/v2-cloth/round2-brief.md`, `a3-final/`, judges' notes; device test `.shots/v2-cloth/device/`.
- Night grounds proof: `.shots/v2-night/`. maisa.ai study: `.shots/ref-maisa/`.
- Reviews: `.shots/v2-build/qa1-critic/`, `qa1-fidelity/`, `qa2-critic/`.

## Desktop decisions, 5 December 2026

The owner retained the original introduction and approved the printed buying illustration. Desk, slip and customer ledger stay in view at rest. The full-width navy ends after carrier terms and gains. The portal opens on paper with its three published lanes. The joining letter faces a four-step list within a single spread. After trying the city controls, the owner selected the printed cloth. The homepage opens the wool to London and the Steelyard. Each corner brings a different sourced account into the weave. [Current commission](creative-goal.md)
