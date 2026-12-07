# Kontorship visuals: retakes after the first site review (2026-12-04)

For the designer's Codex session. Paste everything below the line.

---

The finished pictures are on the site, and two independent reviews of the production build agree on what holds them back. Make the retakes below from the same masters and in the same grade as the approved set. K01 Take 3 is still the visual reference for the whole set.

## How to deliver

- Write new files only, into `src/assets/pictures/`, with a new take number (for example `k01-b-lit-take4.webp`). Do not overwrite the current takes.
- Do not edit any component, script, style or data file. Claude wires the new takes into the site and re-runs every check, so one writer stays on the code.
- Run `node .shots/v2-pictures/check-grade.mjs` on every new file and keep its output. Lamps may go up to OKLCH chroma 0.11; nothing else changes in the grade.
- Pairs stay pixel-registered: a lit take must line up with its dusk take to the pixel. Only the lights change.
- When you are done, list the files, their sizes and the check-grade results.

## 1. K01 and K02 lit takes: the lights must be seen

The hero's one movement is "the ship as its lights come on", but the lit takes look the same as the dusk takes. Only 0.23 % (K01) and 0.44 % (K02) of the pixels differ, against 6.6 % for K04.

- Make the bridge windows, deck floodlights and the masthead light read clearly at 1x on a ship about 520 px wide on a 1440 px screen. Aim for 6 to 12 warm points of light.
- Add a faint warm reflection of those lights on the water under the hull.
- Change nothing else: same sky, sea, ship and framing.

## 2. K01 and K02: ground the ship (dusk and lit, as a new registered pair)

The ship looks pasted on the sea (see `.shots/v2-build/qa2-critic/crops/hero-ship-waterline-1440.png`).

- Give it a soft waterline, a broken reflection under the hull and a slight bow wave.
- Add a little atmospheric haze to the hull and containers, and a few pixels of haze along the horizon so it is not a ruler-straight line.
- The stern must stay at exactly 0.7247 of the frame width in K01, because the page aligns it with the right text edge. In K02, keep the mast tip at 65 % of the frame height.

## 3. K04: retake the quay band (dusk and lit pair, desktop 5:2 and phone 4:3)

Both reviews call this the one picture that breaks the set (see `.shots/v2-build/qa2-critic/crops/crane-waterline-1440.png` and `probe/crane-dusk-vs-lit.png`).

- **Physics:** the ship must float alongside the quay. Its hull meets the water, not the quay line, and the crane wheels stand on the quay.
- **Water:** real harbour water with reflections in front. No mirror-polished apron with seams.
- **Colour:** the water in the hero's grey-teal, around rgb(109,123,122), with blue at most 5 points above red. The current strip measures rgb(49,61,73) to rgb(85,98,113).
- **The foot (new, 2026-12-04):** the page now turns to night under this band. Its lower third melts into the night ground `#1f2a36` (the night water of K11), so let the water deepen evenly towards that colour in the lowest 30 % of the frame, with no bright reflections there.
- **Light:** exposure a little under the hero's, so the evening keeps darkening down the page. The sky goes towards the hero's pale pink, not apricot.
- **Cranes:** use the same ship-to-shore A-frame cranes as K08, K11 and K12, not a luffing gantry.
- **Lit take:** the quay lamp heads, crane floodlights and bridge windows clearly come on, with warm pools of light on the quay.

## 4. K11: the harbour under the footer

At 1440 the skyline, cranes and ship form a strip only about 45 px tall, so the picture reads as a gradient. Make the skyline about 100 to 120 px tall at 1440, keeping the peach sky above and the calm, dark water below; the footer text stands on that water.

## 5. K12: the empty berth (404)

The picture's foot is quay and bollard, so it ends on a hard edge inside the paper, which the design forbids. Retake it with calm water in its lower 30 % so it can melt at both edges. Keep the bollard whole.

## 6. S1: the share image

The current share image is a 372 KB PNG crop of K01 with no name on it, so a link preview shows an anonymous ship. Set the wordmark from `brand/kontorship-wordmark.svg` in ink, in the sky at top left, at the page's proportions. Deliver it at 1200 x 630 as JPEG or WebP, at 120 KB or less.

## 7. M0, only if the owner keeps the film

If the film stays, its last frame must be the new lit take from item 1, so the lights come on in the film. It plays once and holds that frame.
