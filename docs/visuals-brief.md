# Kontorship: pictures, films and motion for v2

The brief for every visual asset on the rebuilt kontorship.com, written for the people who will make them: a photographer or image-maker working with generators, a cinematographer or motion designer for the one film, and a material or 3D artist for the cloth. It is the companion of `.shots/v2-direction/DESIGN-v2.md`, which says where each asset sits and how the page treats it. The proof at `.shots/v2-direction/proof/index.html` shows the slots with toned black-and-white stand-ins.

It supersedes `.shots/v2-pictures/prompt-pack-draft.md` (kept for its research) and, on colour, `docs/visuals-brief.md`. The grade tools from that work stay: `apply-grade.mjs`, `kontorship-grade-v2.cube` and `check-grade.mjs` in `.shots/v2-pictures/`.

## 0. Read this first

- **One film, one evening, one grade.** Every frame on the page is a few minutes later than the one before it, in the same northern port, shot on the same camera, through the same lenses, graded the same way. Seen as thumbnails in a row, they must look like stills from one feature film.
- **Real where it is a claim.** Generated pictures show places, objects and light. They never show a member, the team, the procurement office, a customer, a real ship, a real terminal or a real document. Real people and real screens come only from real photography, later, with releases.
- **No people in any frame.** Not near, not far, not from behind. An empty room or quay says "the owner was here" better than a stranger can.
- **Nothing on the page is amber but the page.** The site's one accent (`#e8a020`) is lamplight. Inside the pictures, no box, lamp or sky is amber, yellow, mustard or ochre, and no colour is louder than chroma 0.11. That is what makes the page's amber read as the light that comes on.
- **Pairs are relit, never regenerated.** Where a frame changes light (K01, K02, K04, and the film M0), both states come from one master. The page crossfades them in place; anything that moves between the two takes shows as a ghost.
- **Composition is specified in percent of the delivered frame**, measured from the top left. The page aligns type and grid to these numbers; a ship 3 % off is a visible error at 1440 px.
- **Order of work:** K01 first and nothing else until it is approved, because it sets the film for every other frame. Then K02, K04, K03, K08, K11, K12. In parallel: the cloth material (T1, T2) and its reference film (R1). M0 last, from the approved K01 pair.

### Deliverables, naming and provenance

- Folder: `Kontorship_Asset_Pack/pictures_v2/` with `stills/`, `films/`, `cloth/`, `refs/`.
- For every still, two files side by side: the ungraded upscale and the graded master, sRGB, 16-bit PNG (or maximum-quality 8-bit JPEG if 16-bit is impossible), at the exact delivery size. Name them `k01-a-dusk-take3.png` and `k01-a-dusk-take3-graded.png`.
- `PROVENANCE.md` beside the files, one line per file: tool, model and version, date, seed, the full prompt as sent, the reference images used (only our own frames), upscaler and settings, and a link to the generator's terms showing commercial use is allowed. No photograph of a real person, ship, place or artwork is ever used as an input.

### The grade, as tools

1. Pick the take by the acceptance list (section 10).
2. Upscale to the delivery size with a detail-preserving upscaler at its lowest creativity setting. Never a "creative" upscale: it invents text and rivets.
3. Grade: `node .shots/v2-pictures/apply-grade.mjs in.png out.png`, or the 33-point LUT `kontorship-grade-v2.cube` in Resolve, Photoshop, Affinity or ffmpeg, then trim by eye to the numbers below.
4. Check: `node .shots/v2-pictures/check-grade.mjs out.png --melt top|bottom|both|none`, with the edge mode given for each frame. Fix or reject anything that fails. Hero frames (K01, K02) may exceed the mean-L ceiling (up to 0.80) because half of each is reserved sky.

## 1. The story: one evening in the harbour

The page reads top to bottom as one evening on a northern European coast, from the last light to the lamps. Light comes on only where boxes stand together.

| Asset | Where on the page | Time after sunset | The light | What it says |
|---|---|---|---|---|
| K01, K02 | Hero | about 15 minutes | Afterglow low in the sky, cream overhead; the ship's lights come on (pair) | Many owners' boxes on one ship: the alliance, arriving |
| K03 | The problem | about 20 minutes | Cold ambient, no lamp near; the last raking light | One box, closed, alone. Never lit |
| K04 | How it works | about 25 minutes | Warm white lamps switching on over the quay (pair) | Boxes of many colours loaded together, as the lamps come on |
| T1, T2, C1 | The name (the cloth) | about 30 minutes, indoors | Warm side light through a window, upper left | The cloth the Kontore traded, held at four posts |
| K08 | Who it is for | about 40 minutes | Desk lamp on inside, blue-grey dusk outside | The owner's office over the yard; the owner just stepped out |
| K11 | Apply, into the footer | about 60 minutes | The harbour lit, a last band of pale light at the horizon, dark water | The whole harbour lit. The evening ends |
| K12 | 404 | about 20 minutes | Dusk, lamps off | The ship has just left. A little wry |

### Continuity bible

- **The port.** An unnamed deep-water container port on a northern European coast: a wide roadstead, a long straight quay, ship-to-shore cranes, wet concrete after rain. No landmark, no skyline anyone could name, no signs. Still air, light sea haze.
- **The ship.** One mid-size container feeder, about 170 m long, the same vessel in K01, K02, K04 and K11: hull in weathered graphite with a darker boot-top, white accommodation block and bridge aft, a single funnel in plain graphite, a foremast with one lamp. No name on the bow or stern, no funnel mark, no livery, no IMO number, no draught marks.
- **The boxes.** Standard ISO 20 and 40 foot containers, corner castings correct, stacked corner on corner, weathered paint in the member colours below, mixed with no pattern: never sorted by colour, never a gradient, never a rainbow. No logos, no lettering, no CSC plates, no stickers.
- **The lamps.** Warm white (about 2700 to 3000 K), rendered cream-apricot after the grade. Never the orange of low-pressure sodium, never the blue-white of cold LED, never amber.
- **The camera.** A large-format digital cinema camera with soft vintage spherical primes (no anamorphic flares, no oval bokeh), shot at real working heights, horizon level, verticals straight. A long lens (85 to 180 mm) for the exteriors at distance, 35 to 65 mm for the close and interior frames. Tripod, never handheld, never a drone.
- **The print.** Graded like 35 mm print film: lifted blacks, a soft shoulder, fine organic grain, faint halation round lamps. Then the page lays one shared grain plate (G1) over every picture, so frames from different sessions sit together.

## 2. The master grade paragraph

Put it first, word for word, in every still and film prompt. Then the shot paragraph, then the negatives. For tools without a negative field, append the negatives as one sentence starting "Avoid:".

```
Cinematic colour still from a quiet European feature film about the freight trade, one evening
in a northern port, shot on a large-format digital cinema camera with soft vintage spherical
primes and graded like 35 mm print film, printed soft on warm matte paper. Real working places
of freight, exact and unstaged, seen by someone who works there. Light: the minutes after
sunset, the sun below the horizon and never visible; the sky pale apricot-grey low down and pale
cream higher up, never blue, never purple; warm white lamps just coming on, cream-apricot, never
yellow and never orange. Colour: the shade is neutral graphite, never brown, never teal; colour
rises only where the light falls; real weathered paint in oxide red, faded teal, olive, slate
blue, bone, rust brown and graphite, all low in saturation; one cool second colour from the world
itself, such as sea slate, wet concrete or bare steel. Tone: lifted blacks, a soft filmic roll-off
in the highlights, nothing pure white, low to medium contrast, fine organic film grain, gentle
halation around lamps, light atmospheric haze. Level horizon, straight verticals, deep enough
focus to read the trade. One clear subject and large calm areas of sky, water or wall.
Mechanically correct: ISO containers with true proportions and corner castings, stacks aligned
corner on corner, cranes, spreaders and hulls as built. No people anywhere.
```

### Master negatives

```
people, person, figure, silhouette, face, hands, crowd, worker, crew; text, letters, numbers,
logos, signage, characters in any script, ship name, carrier livery, funnel mark, IMO or
registration numbers, flags, stickers, CSC plate, watermark, signature; amber, yellow, mustard
or ochre containers, yellow or orange sky, orange sodium light, sunset postcard, visible sun disc,
sun star, lens flare streaks, anamorphic flare, oval bokeh, purple, magenta, electric blue sky,
neon, teal and orange grade, oversaturated colour, HDR, crushed blacks, pure white; globes, world
maps, network lines, glowing arcs, anchors, ship wheels, compasses, rope as decoration, sailing
ships, cogs, parchment, wax seals, certificates, gold, heritage costume; recognisable landmarks,
Bryggen, Speicherstadt, Holstentor, skyline; CGI, 3D render, illustration, painting, tilt-shift,
drone view, fisheye, dutch angle, vignette, border, frame, rounded corners; floating or
misaligned containers, impossible cranes, warped hulls, duplicated objects, melted rivets
```

### The grade in numbers

The grey axis: what a neutral grey becomes at each brightness. Chroma rises with light.

| Role | Hex | OKLCH L / C / h |
|---|---|---|
| Floor (no pixel darker) | `#1c1a18` | 0.22 / 0.005 / 68 |
| Graphite shadow | `#282624` | 0.27 / 0.005 / 68 |
| Iron | `#3b3935` | 0.35 / 0.007 / 85 |
| Stone, low mid | `#57534b` | 0.44 / 0.014 / 85 |
| Taupe, mid | `#7e7565` | 0.57 / 0.026 / 82 |
| Sand, high | `#ab9a7f` | 0.69 / 0.043 / 79 |
| Oat, high | `#d3c3a7` | 0.82 / 0.042 / 82 |
| Cream, peak (one step under the paper) | `#ece4d4` | 0.92 / 0.023 / 85 |

Cool colours appear only where the world is cool (water, sky in shade, steel), never as a tint over the frame.

| | Hex | |
|---|---|---|
| Petrol shadow | `#26302f` | deep water |
| Sea slate | `#4a5856` | water, wet concrete |
| Sage haze | `#7b857c` | distance, haze over water |
| Dusk slate | `#4f5e70` | sky in shade, a slate-blue box |

The member colours: weathered container paint, distinct in hue, low in chroma. These carry the idea.

| | Hex | OKLCH C |
|---|---|---|
| Oxide red | `#7f4636` | 0.083 |
| Brick | `#74463f` | 0.065 |
| Rust brown | `#6a4232` | 0.062 |
| Olive | `#646244` | 0.045 |
| Faded teal | `#4b6764` | 0.033 |
| Slate blue | `#4e5b6b` | 0.031 |
| Bone | `#c4b79c` | 0.040 |
| Graphite | `#3a3734` | 0.007 |

Light and the page around the pictures:

| | Hex | Rule |
|---|---|---|
| Lamp glow | `#c8955c` | chroma 0.096: the warmest thing a picture may hold, in small areas, never above 0.11 |
| Page amber | `#e8a020` | page only, chroma 0.152. Nothing in a picture comes near it |
| Paper | `#f3efe6` | no pixel is lighter; melt zones fade towards it |

Measurable rules (`check-grade.mjs`): 1st-percentile L at least 0.16; 99.9th-percentile L at most 0.953; mean L 0.30 to 0.70 (heroes to 0.80, K11 from 0.25); chroma 99th percentile at most 0.10 and 99.9th at most 0.13; cool chroma (hue above 120 degrees) 99th percentile at most 0.065; the darkest 10 % average chroma at most 0.035 with a warm-neutral or faint slate hue; the lightest 15 % cream or apricot (OKLab b 0.005 to 0.06); at least 8 % of coloured pixels outside the warm band (the second hue); melt edges pale and calm.

## 3. Stills

Each still lists: the slot, the deliverables, the composition, the light, the camera, the prompt (append to the master paragraph), the negatives (append to the master negatives), the check, and what the page shows until it arrives.

### K01. Many colours, one ship (hero, desktop): a pixel-registered pair

- **Slot.** The first screen, full-bleed, sized by its height (about 108 % of the viewport) and positioned so the ship's stern stands exactly on the right text margin at every screen width. Its sky is the page: the headline, one sentence, two actions and a launch line sit in it. It is the page's LCP and its most important picture.
- **Deliver.** `K01-a` (dusk, lights off) and `K01-b` (lights on) at **5760 × 2560 px (2.25:1)**, identical geometry; `K01-diff.png`, the absolute difference of the two, which must be black in the sky above 55 % of the height. Generate at 16:9 or 2:1 at the tool's largest size, then extend calm sea and sky left and right to 2.25:1 (outpainting at low strength in the empty areas only, never touching the ship).
- **Composition** (percent of the delivered frame):
  - The ship broadside, **bow pointing left**, towards the headline. Bow tip at x 48.7 %, **stern at x 72.5 %** (the aft end of the accommodation block and transom). Ship length 24 % of the width.
  - Masthead at y 53.7 %, top of the box stack at y 59.8 %, horizon at y 61.7 %, **waterline at y 68.4 %**.
  - **Type zone, x 2 to 57 % and y 12 to 52 %: calm sky only.** No mast, bird, gull, contrail, cloud edge or haze band. OKLab L at least 0.85 everywhere in it, so near-black type holds 4.5:1 on its darkest pixel. The top 10 % of the frame within ΔE 3 of the paper `#f3efe6`.
  - The sky a smooth gradient from cream at the top to apricot-grey at the horizon, with no banding: work in 16-bit and dither.
  - Below the waterline, 31 % of open water in long, low swells, darkening slightly towards the bottom edge. The bottom 24 % melts into the paper, so nothing there matters.
  - Right of the stern at least 18 % of calm sea and sky (wide screens reveal it); left of the bow 48 % of calm sea and sky.
- **The ship.** At anchor, riding to her chain: **no bow wave, no wake**, so the film M0 can be locked off with the ship still. Laden: 9 to 10 bays of boxes three to four high, the colours mixed with no pattern.
- **Light.** About 15 minutes after sunset. The sun is below the horizon behind the camera's right shoulder, so the afterglow lights the low sky behind the ship and catches the box faces softly from the right. Ambient about 7000 K in the shade.
  - `K01-a`, dusk: every lamp off; the low sky a cooler grey-apricot; the boxes' colours muted (chroma about 0.05), the stack reading as many quiet colours, not grey.
  - `K01-b`, lit: bridge windows warm, the accommodation deck lights on, three deck floods along the hatch coamings throwing warm light down onto the box tops so their colours rise about a third (chroma to 0.08), the masthead and foremast lamps on, the horizon glow lifted by a third of a stop, a faint warm sheen on the water near the horizon. The type zone does not change: within ΔE 1.5 between the takes.
  - Make one master, then derive the other take by compositing (lamps and their light passes added or removed), or by a masked image-to-image pass at denoise 0.25 or less confined to the lamps, the box faces and the low sky. Never two generations.
- **Camera.** Large format, 135 mm, from a low headland about 1.5 km off, camera height about 25 m above the water, horizon level. f/8. No compression artefacts, no heat shimmer.
- **Prompt.**

```
[master paragraph]
A laden container feeder ship at anchor in a wide, calm roadstead about fifteen minutes after
sunset, seen exactly broadside from a low headland with a 135 mm lens, the ship small in a very
wide frame, its bow pointing left. She rides quietly to her anchor with no wake and no bow wave.
Graphite hull, white accommodation block and bridge at the stern on the right, one plain graphite
funnel, a foremast at the bow. Her deck is stacked three and four high with containers in many
weathered colours, oxide red, faded teal, olive, slate blue, bone, rust brown, brick and graphite,
mixed with no pattern, as if every box belonged to a different owner. Above her a vast, calm,
cloudless sky, cream at the very top, pale apricot-grey near the horizon, perfectly smooth. Below
her long, low, slate-grey swells with a faint warm sheen near the horizon. The bridge windows and
the deck lamps are just coming on, warm white. Still, exact, quiet.
```

- **Negatives.** `wake, bow wave, spray, moving ship, other ships, coastline, land, birds, gulls, clouds, cloud bands, haze band, boxes sorted by colour, rainbow stripes, bright or saturated boxes, cranes on deck, tugboats, anchor in view, smoke from the funnel`
- **Check.** `--melt both`; hero exemption on mean L.
- **Until it arrives.** The proof's stand-in: `open-water-02`, mirrored, its sky rebuilt, toned into a registered pair (`proof/tools/standins.mjs`), on the private preview only and carrying a `[NEED: K01 colour hero]` marker so the ship check fails. If the owner does not allow toned stand-ins: type on paper, no picture.

### K02. Many colours, one ship (hero, phone): a pixel-registered pair

- **Slot.** The phone's first screen, about 390 × 911 CSS px: the headline and actions in the sky, the ship below them. The page pulls the frame up under the text so the masthead always starts 48 px under the launch line.
- **Deliver.** `K02-a` and `K02-b` at **1440 × 2560 px (9:16)**, generated natively in portrait, never cropped from K01; `K02-diff.png`.
- **Composition.** The same ship, the same moment, closer. Broadside, bow pointing left, the ship spanning x 20 to 79 % and centred. Masthead at y 65 %, horizon at y 70 %, **waterline at y 74 %**. **Type zone, x 5 to 95 % and y 8 to 58 %: calm sky only**, L at least 0.85. Bottom 26 % water; the lowest 20 % melts. Side crops of up to 12 % each must not touch the ship.
- **Light.** As K01, both takes, made the same way.
- **Camera.** 100 mm, from the same headland, a little closer; portrait frame.
- **Prompt.**

```
[master paragraph]
The same moment and the same ship as a wide establishing shot, framed vertically for a phone: a
laden container feeder at anchor in a calm roadstead about fifteen minutes after sunset, seen
broadside with a 100 mm lens, bow pointing left, no wake. The ship crosses the lower third of the
tall frame; above her, two thirds of the frame are calm, cloudless sky, cream at the top and pale
apricot-grey at the horizon, perfectly smooth. Her stack of many weathered colours, oxide red,
faded teal, olive, slate blue, bone, rust brown, brick and graphite, mixed with no pattern.
Slate-grey water below with a faint warm sheen. Bridge windows and deck lamps just coming on.
```

- **Negatives.** As K01.
- **Check.** `--melt both`; hero exemption.
- **Until it arrives.** The proof's portrait stand-in, under the same rule as K01.

### K03. Left in the cold (the problem): dusk only, never lit

- **Slot.** A hard-edged plate beside the four pains. The page stretches the plate to the height of the text beside it, so its ratio floats between 1:1 and 3:5 and the crop is always **anchored at the bottom edge**.
- **Deliver.** One take, **1800 × 3000 px (3:5)**. Every crop from 3:5 down to 1:1, anchored at the bottom, must still read as the whole idea.
- **Composition.** One closed container door, square on, filling the frame edge to edge: the right-hand leaf of a 40-foot box. A vertical locking bar at x 30 to 38 % with its cam keepers and handle gear at y 55 to 75 %; the bottom rail with the forklift pocket inside the bottom 14 %; plain corrugation above, which may be cropped away. No sky, no ground beyond a 2 % sliver at the very bottom, no neighbouring box.
- **Subject.** Faded oxide red paint, chalky and worn to grey primer and bare steel at the edges of the bars and the rail, a few old scrapes. The door is shut. Nothing is written on it.
- **Light.** About 20 minutes after sunset, in shade: cold ambient (about 7500 K) from the open sky, plus the last weak raking light from the upper left grazing across the corrugation so every rib throws a fine shadow. No lamp anywhere near. This frame is the only one where the light never comes on.
- **Grade.** The oxide stays muted (chroma at most 0.075) so the plate is never the loudest thing on the page. Bare steel and the shadow in the corrugation troughs carry a faint slate: that is the second hue (the stand-in failed it).
- **Camera.** 65 mm, 1.2 m height, perpendicular to the door, f/8, tripod.
- **Prompt.**

```
[master paragraph]
A single shut container door seen square on and filling the whole frame: the right-hand door leaf
of a 40-foot container, faded oxide red paint gone chalky and worn to grey primer and bare steel
along the edges, one vertical locking bar with its cam keepers and handle gear, the bottom rail
with its forklift pocket along the lower edge. Cold evening shade about twenty minutes after
sunset, the last weak light raking from the upper left across the corrugations so each rib throws
a fine shadow; a faint cold slate in the shadows and on the bare steel. No lamp, no sky, no other
box, nothing written anywhere. Quiet, closed, alone.
```

- **Negatives.** `open door, seal, lock, padlock, CSC plate, stickers, chalk writing, graffiti, rust holes, dents, rain drops, puddles, warm light, lamp glow, sky, ground, other containers`
- **Check.** `--melt none`. Its saturated-pixel share must stay under the band's and the hero's.
- **Until it arrives.** The toned door stand-in (`door-dusk.jpg` in the proof), under the stand-in rule.

### K04. Loaded together, lamps coming on (how it works): a pixel-registered pair

- **Slot.** A full-bleed band under "Pool your volume. Buy as one.", melting into the paper at both edges, its lamps coming on once as it enters the screen. One of the page's two dark moments.
- **Deliver.** `K04-a` (lamps off) and `K04-b` (lamps on) at **3840 × 1536 px (5:2)**, plus a native phone pair at **1600 × 1200 px (4:3)**; diff files for both.
- **Composition.**
  - **Top 22 %: calm pale sky only.** No crane girder, boom, cable, mast or lamp post may enter it. Frame from across the basin so the cranes sit in the middle band with their booms lowered over the ship.
  - **Bottom 25 %: calm wet concrete** with soft lamp reflections, no rails, bollards or markings in the lowest 10 %.
  - The middle band, 22 to 75 %: a ship alongside, a ship-to-shore crane with its spreader lowering one box onto a stack of boxes in many colours, two or three lamp masts on the quay to the right, the hull's graphite and the stack's colours reading clearly.
  - Phone 4:3: the crane, the box on the spreader and the stack, top 20 % sky and bottom 22 % quay calm in the same way.
- **Light.** About 25 minutes after sunset. `K04-a`: the last light only, the stack's colours quiet. `K04-b`: the quay lamps and the crane's floods on, warm white pools on the stack and the wet concrete, the colours rising where the light lands. Upper sky unchanged between takes.
- **Camera.** 85 mm from the opposite quay about 150 m away, camera height 4 m, level, f/8, tripod.
- **Prompt.**

```
[master paragraph]
Across a calm harbour basin about twenty-five minutes after sunset, a container feeder lies
alongside a long wet quay while a ship-to-shore crane, its boom lowered over the ship, lowers one
container on its spreader onto a stack of containers in many weathered colours, oxide red, faded
teal, olive, slate blue, bone, rust brown, brick and graphite, mixed with no pattern. The spreader
locked on the box's four corners, the hoist ropes straight. Two or three lamp masts along the
quay to the right. The upper fifth of the frame is calm, pale, empty sky with nothing reaching
into it; the lower quarter is calm wet concrete with soft reflections. The quay lamps and the
crane's floodlights are just coming on, warm white, their light landing on the stack.
```

- **Negatives.** `crane boom raised into the sky, girder along the top edge, cables at the top edge, trucks, straddle carriers, workers, hi-vis, rain, sparks, blue night sky, orange sodium light, carrier logos on boxes or crane`
- **Check.** `--melt both` on each take.
- **Until it arrives.** The toned quay stand-in, shown as a hard-edged plate inside the margins (stand-ins have a crane across their top edge and must not melt there).

### K08. The owner's office (who it is for)

- **Slot.** A hard-edged 4:5 plate beside "Made for owner-led forwarders". The H2's cap line stands on its top edge.
- **Deliver.** One take, **1600 × 2000 px (4:5)**.
- **Composition.** A small first-floor office above a warehouse. A wide window fills the upper 60 %, looking down into the yard: a dock door open, a truck backed onto it with a container on its trailer, a few boxes in member colours stacked beyond. The desk crosses the lower third: a desk lamp just switched on making a warm pool, a desk phone with a coiled cord, reading glasses resting on a short stack of printed pages turned face down, a mug, the chair pushed back as if someone just stood up. A whiteboard wiped almost clean on the side wall. Lived-in and orderly.
- **Light.** About 40 minutes after sunset. Inside, the warm lamp (about 2900 K) is the key; outside, blue-grey dusk with a last pale band low in the sky, the yard's first lamps on. The room's shade stays neutral graphite.
- **Camera.** 35 mm at 1.3 m, verticals corrected, f/5.6, tripod.
- **Prompt.**

```
[master paragraph]
A small first-floor office above a warehouse in a northern port town, about forty minutes after
sunset, nobody in the room. A wide window fills the upper part of the frame and looks down into
the yard: a dock door open, a truck backed onto it with a container on its trailer, a few
containers in weathered member colours beyond, the yard's first lamps on under a blue-grey dusk.
On the desk in the lower third, a desk lamp just switched on makes a warm pool of light over a
desk phone with a coiled cord, reading glasses on a short stack of printed pages turned face
down, a mug. The chair is pushed back as if the owner has just stood up. A whiteboard wiped
almost clean. Lived-in, orderly, quiet.
```

- **Negatives.** `people, readable paper, writing on the whiteboard, computer screens with interfaces, logos on mugs, framed certificates, trophies, plants, startup office, glass meeting room, luxury furniture`
- **Check.** `--melt none`.
- **Until it arrives.** No plate: the text takes columns 1 to 7 and the section reads as text only.

### K11. The harbour lit (apply, into the footer)

- **Slot.** After the form, full-bleed, about 72 % of the viewport tall, melting in from the paper over its top 30 %. The footer's paper-coloured type sits on its calm dark water. The evening's last frame and the page's second dark moment.
- **Deliver.** **3840 × 1646 px (21:9)** and a native phone version at **1440 × 1800 px (4:5)**.
- **Composition.** Seen from a high point with a long lens looking slightly down, so the frame's top edge holds only the low, still-pale sky near the horizon and never the dark zenith.
  - **Top 30 %: pale haze** (cream-grey, lit softly from below by the harbour), calm, for the melt.
  - Horizon and the far quay at y 34 to 40 %: the same feeder moored under its lamps, cranes at rest, every lamp on, small in the frame.
  - Lamp reflections allowed only in the band y 40 to 56 %.
  - **Footer zone, x 4 to 96 % and y 58 to 100 %: dark, calm, almost featureless water**, mean L 0.30 or less, no bright reflection, so paper-coloured 14 px type holds 4.5:1 on its lightest pixel.
- **Light.** About 60 minutes after sunset: the harbour fully lit, warm white points and their long soft reflections, a last pale band low in the sky.
- **Camera.** 180 mm from a hill about 2 km away, slightly downward, f/8, long exposure smoothness on the water (no motion trails on anything else).
- **Prompt.**

```
[master paragraph]
A wide northern harbour seen from a high point far away with a long lens, about an hour after
sunset. The top of the frame is pale haze glowing faintly from the harbour lights below, cream-grey
and calm. Across the middle, small and far, a long quay with a laden container feeder moored
under her lamps and the ship-to-shore cranes at rest, every lamp lit warm white, their long soft
reflections on the water just below them. The lower half of the frame is dark, calm, almost
featureless water in deep slate and graphite, darkening towards the bottom edge. Calm, wide,
final.
```

- **Negatives.** `stars, moon, night-blue sky, dark sky at the top, fireworks, light trails, moving boats, bright reflections in the lower half, city skyline, bridges, lighthouse, purple or magenta`
- **Check.** `--melt top`; K11 may run to mean L 0.25. Measure the footer zone separately: mean L 0.30 or less and no pixel above L 0.45.
- **Until it arrives.** The footer sits on paper with its one hairline (the proof shows this).

### K12. The empty berth (404)

- **Slot.** The 404 page, full-bleed, melting at its top, under "No Kontor at this address."
- **Deliver.** **2400 × 1600 px (3:2)**.
- **Composition.** A long straight quay edge running from the lower left to a vanishing point at x 60 %, iron bollards with no lines on them stepping into the distance, black fenders, a still strip of water. Beyond, in the haze, the cranes parked with their booms raised. **No ship.** Upper 45 % pale calm sky for the melt.
- **Light.** About 20 minutes after sunset, lamps still off.
- **Camera.** 35 mm, 1 m above the quay, level.
- **Prompt.**

```
[master paragraph]
An empty container berth about twenty minutes after sunset. A long, straight quay edge runs into
the distance, a row of iron bollards with no lines on them, black rubber fenders, a still strip
of dark water. Far beyond in the haze the ship-to-shore cranes are parked with their booms
raised. No ship. Wet concrete reflects the pale sky. The upper half is calm, pale, empty sky.
Quiet and a little wry, as if the ship has just left.
```

- **Negatives.** `ship, boats, debris, ropes on bollards, storm, graffiti, signage, lamps lit`
- **Check.** `--melt top`.
- **Until it arrives.** The 404 on paper with no picture.

### S1. The share image

- **Deliver.** **1200 × 630 px**, cropped from the approved, graded `K01-b`: the ship in the right half, the calm sky on the left, **no text burned in** (the build sets the wordmark if it wants one). Also a `1200 × 1200` square for messengers.
- **Until it arrives.** The wordmark centred on paper.

## 4. Films

### M0. The lights come on (hero): one shot, played once

- **Slot.** The hero. It plays once, muted and inline, after the page has loaded and is idle, only on fast connections without Save-Data and never under reduced motion. It starts exactly on `K01-a` (the still already on screen) and **holds on its last frame**, which is the lit state. It replaces the still-pair crossfade; it never loops.
- **Shot.** Image-to-video from the graded `K01-a` as the **first frame**, conditioned on the graded `K01-b` as the **last frame** (tools with start and end keyframes). The camera is **locked off**: no push, pan, zoom, parallax or drift. The ship is at anchor and does not move. Nothing enters or leaves the frame.
- **Duration and rate.** 6.0 s, 24 fps, 144 frames, 180-degree shutter look.
- **Cue sheet** (seconds:frames):
  - 0:00 to 0:12, hold on `K01-a`.
  - 0:12 to 2:00, the bridge windows warm from dark to full, ease-in-out, no flicker.
  - 1:00, the accommodation deck lights come on over 6 frames.
  - 2:06, the midships deck floods come on; their light spreads over the box tops for 18 frames and the colours rise.
  - 3:06, the foremast and masthead lamps come on.
  - 0:12 to 5:00, the horizon glow lifts by a third of a stop.
  - Throughout, the long swell moves slowly and evenly; the sheen near the horizon warms with the glow.
  - 5:00 to 6:00, settle. The last 12 frames match `K01-b`'s light (mean ΔE 2 or less outside the water).
- **Safe area for type.** x 2 to 57 %, y 12 to 52 % never changes: luminance stable within 1 %, no cloud movement, no flicker, so the headline's contrast never moves.
- **Format.** Masters: ProRes 422 HQ, 10-bit, Rec.709, 3840 × 1707 (2.25:1), plus first and last frames as 16-bit PNGs. Web encodes (made by the build): 2560 × 1138 H.264 High at most 2.5 MB and AV1 or VP9 WebM at most 1.6 MB; no audio track.
- **Phone version.** `M0-m` from `K02-a` to `K02-b`, same cue sheet, master 1440 × 2560, web 1080 × 1920 at most 1.2 MB, type zone x 5 to 95 %, y 8 to 58 %.
- **Prompt** (for the image-to-video tool):

```
Locked-off camera, absolutely no camera movement. The container ship stays exactly still at
anchor. Over six seconds, the ship's lights come on one cluster at a time: first the bridge
windows glow warm white, then the accommodation deck lights, then the floodlights over the
containers, whose many muted colours brighten softly as the light reaches them, then the masthead
and foremast lamps. The low sky near the horizon warms very slightly. The long, low swell moves
slowly and evenly. The upper sky does not change at all. No flicker, no birds, nothing enters the
frame.
```

- **Reject** any take where boxes warp, the stack shimmers, the horizon breathes, lamps flicker, the upper sky moves or the water's motion loops visibly.
- **Until it arrives.** The registered still pair crossfaded once over 2.4 s. The site launches on that; M0 is an upgrade.

## 5. Motion and interactive assets

There is no Lottie, no image sequence and no After Effects motion on this page: nothing on it is a vector animation, and every movement is either light (pairs, M0) or physics (the cloth). The page's own micro-motion is CSS, specified in DESIGN-v2 ("Motion"), and needs no asset.

### A1. The cloth (the name): a real-time WebGL object

The one signature moment. Built in OGL on WebGL 2 from the existing XPBD solver (`src/scripts/cloth.ts`), with the materials in section 6. This spec is for the creative developer and for whoever tunes it against R1.

- **What it is.** Seen from directly above, a rectangle of undyed wool broadcloth spans four short pins standing out of the paper. Gravity pulls it towards the page. Its four corners are the four Kontore in true compass relation: Bergen top left, Novgorod top right, London bottom left, Bruges bottom right. A 2 px amber selvedge thread runs along its lower edge.
- **Proportions.** Stage 6:5 on desktop (682 × 568 CSS px at 1440, never wider than 60 % of the viewport), 4:5 on phones. The cloth spans 84 % of the stage; the pins' heads stand 24 px above the paper in simulation units; held, the belly of the cloth hangs to within 6 px of the paper at its centre.
- **Simulation.** 40 × 40 cells desktop, 28 × 28 phone, five substeps at a fixed 60 Hz; stretch compliance 0, shear about 1e-6, bend about 2e-4 (wool is soft but has body); air damping about 0.02 per step. Tune all three against R1 until a still of the sim and a still of R1 cannot be told apart at thumbnail size.
- **Timing.**

| Moment | What moves | Timing, easing |
|---|---|---|
| Arrival (once, when 30 % of the stage is in view) | The four pins start drawn 18 % in, the cloth resting on the paper in soft folds; together they move out to their stations and the cloth lifts, comes taut and settles, overshoot at most 4 px | 2400 ms, `cubic-bezier(.45,0,.25,1)` |
| Rest | A low-frequency wind field lifts and lowers the middle of the cloth by at most 6 px | one slow swell per 7 s, aperiodic |
| Pointer | Pointer velocity becomes a local updraught (radius 22 % of the cloth's width), at most 12 px at 1440; the pins never move | critically damped, about 900 ms to settle |
| Touch | A drag across the stage is the same updraught; vertical scrolling is never captured (`touch-action: pan-y`) | as pointer |
| A post (hover, focus, tap) | Its pin rises 6 px and the cloth tightens towards it; the post's 6 px ink point turns amber; one sourced line appears under the stage | 480 ms house ease; colour and line 260 ms |

- **Light.** One warm key (about 3400 K) from the upper left at 35 degrees of elevation, raking enough to show the weave; a soft fill bounced from the paper; one soft contact shadow on the paper, tight where the cloth comes close, wide and faint where it lifts. Match L1.
- **Colour.** The lit cloth's mean colour stays between `#e3d9c6` and `#ece4d4`: it never glows lighter than the paper. The selvedge reads as the page's amber.
- **Budgets.** 3 ms GPU and 2 ms CPU per frame on a mid-range phone, DPR capped at 1.5, renders only in view, sleeps when calm or hidden, created at 1.5 viewports away.
- **Fallback.** C1, the composed still, under reduced motion, without WebGL 2, or without JavaScript. Its posts stay buttons and still light and caption on hover, focus and tap.

### A2. The light coming on (hero and band)

Built by the page from the pairs, no file of its own: the lit take is laid over the dusk take and faded in once over 2400 ms, `cubic-bezier(.45,0,.25,1)`, with no scale and no movement. The hero starts 300 ms after load; the band when an eighth of it is in view. The pairs' registration is what makes this work: any pixel that moved between takes will double for the length of the fade.

## 6. The cloth material

### T1. Undyed wool broadcloth (texture set)

- **Deliver.** A seamless tile at **2048 × 2048 px** representing about 12 cm of cloth: albedo (sRGB, 16-bit PNG), normal (OpenGL convention, +Y up), height (16-bit), roughness (wool, about 0.85 to 0.95), and an optional sheen map for the fibre halo. Plus a 2 × 2 tiling proof with no visible seam or repeating slub.
- **Colour.** Mean albedo between `#e3d9c6` and `#ece4d4`, never lighter than the paper `#f3efe6`. Even, delit: no shading, no folds, no vignette.
- **Best method.** Scan a real swatch: undyed, fulled wool broadcloth (a heavy plain weave, slightly felted, about 450 g per square metre), photographed flat with cross-polarised light for the albedo and four to eight light directions for photometric-stereo normals and height, then made tileable. Acceptable method: generate the albedo with the prompt below and derive the maps in a texture tool, then check the normal map against R1's close-up.
- **Prompt** (albedo only; do not use the master paragraph):

```
Seamless tileable texture, flat and evenly lit from directly above, of heavy undyed natural wool
broadcloth: a fulled plain weave, slightly felted, a soft halo of fibres, occasional slubs. Cream
to oat colour, close to #e9e1d0. About twelve centimetres of cloth across the tile. No folds, no
shadows, no perspective, no seams, no pattern, no print, no stains.
```

- **Negatives.** `folds, wrinkles, perspective, vignette, shading, linen sheen, synthetic shine, twill, herringbone, pattern, print, stains, text`

### T2. The amber selvedge

- **Deliver.** A strip at **2048 × 64 px**, seamless along its length, matching T1's weave at the same scale: a 4 mm list (2 px on screen at 1440) woven in amber yarn along one edge, the amber in the albedo at `#e8a020` so that, under the warm key, it reads as the page's amber; the rest of the strip is T1. With its own normal and height.
- **Why.** The page's one larger amber moment, and a cloth-maker's detail: a coloured list along the selvedge.

### R1. Reference film of real cloth (for tuning, never published)

- **Set.** A 1.0 × 1.2 m length of the same undyed wool, its four corners tied to four short sliding posts on a cream paper sweep the colour of the page; the camera overhead, locked off; key light a 1 × 1 m softbox through a scrim at the upper left, about 3400 K, at 35 degrees, a white bounce opposite; a grey card and a colour checker in the first frames.
- **Takes.** 4K (or 6K), 60 or 120 fps, 10 to 20 s each. (1) Slack to held: the four posts slide out together from 82 % to 100 % of the span over about 2.5 s, the cloth lifts off the paper and settles. (2) Breathing: a fan off frame at its lowest speed, 20 s. (3) A hand fanned once across the cloth, the draught. (4) One corner lifted 3 cm and released. Plus stills of the cloth at rest, slack and held.
- **Use.** Tune stiffness, damping, the settle and the contact shadow; frame-match a still of the sim against a still of R1.

### L1. Light reference

A 2K HDRI of R1's set from the cloth's position, or, at least, the key light's direction, height, size and colour temperature written down with a grey-card frame. The render and the photographs must share one light.

### C1. The composed still (fallback and share image of the name section)

- **Deliver.** The cloth held and at rest, lit as above, **2400 × 2000 px (6:5)** and **1600 × 2000 px (4:5)**, as two layers so it sits on the page without a seam: the cloth with alpha, and the contact shadow as a greyscale multiply layer. A flattened version on exactly `#f3efe6` as well.
- **Method.** A render from the tuned sim (preferred: it matches the live object), or a graded photograph of R1's held state if the render cannot be matched.

## 7. Utilities

### G1. The shared grain plate

**512 × 512 px**, tileable, monochrome: mid grey (128) with Gaussian noise at σ about 18/255, softened by a 0.6 px blur so it reads as film, not digital; at 1x and 2x. The page lays it over every picture, inside the picture's mask, at about 6 % soft-light. Never on the paper.

### W1. Paint swatch card (optional reference)

Eight real weathered painted steel samples, one per member colour (oxide red, brick, rust brown, olive, faded teal, slate blue, bone, graphite), photographed flat in daylight beside a grey card and a colour checker, with their measured OKLCH values. One physical reference for the prompts and for `check-grade.mjs`, so the members' colours stay weathered and under the amber.

## 8. What the page shows until each asset arrives

| Asset | Until it arrives |
|---|---|
| K01, K02 | The proof's toned stand-in pairs on the private preview only, each carrying a `[NEED: ...]` marker so the ship check fails; or, if the owner does not allow toned stand-ins, type on paper with no picture |
| K03 | The toned door stand-in under the same rule; otherwise no plate, and the pains and the statement move to columns 1 to 7 |
| K04 | The toned quay stand-in as a hard-edged plate inside the margins (never melted), same rule |
| K08 | No plate; the text reads alone in columns 1 to 7 |
| K11 | The footer on paper with its hairline |
| K12 | The 404 on paper with no picture |
| S1 | The wordmark centred on paper |
| M0 | The registered still pair crossfaded once over 2.4 s |
| T1, T2 | A procedural plain-weave normal map in the paper's colour, without the selvedge |
| R1, L1 | Tuned by eye against the proof's reference values; the sim is not signed off until R1 exists |
| C1 | A render of the untextured cloth, regenerated when T1 arrives |
| G1 | No grain |

## 9. People, places and honesty

- No person, near or far, in any generated frame.
- No real ship, terminal, town or company. No landmark. No readable text of any kind.
- No picture may imply something that has not happened: no member meeting, no signed agreement, no team at work.
- Historical images (if the owner ever wants one for the name section) come only from public-domain or openly licensed sources, with the source URL and licence recorded in `src/data/site.ts` and credited on the page. None is commissioned now: the cloth carries that section.

## 10. Acceptance, per frame

A take is accepted only when every line holds.

1. `check-grade.mjs` passes with the frame's edge mode, after the grade.
2. At 100 % zoom: no glyph or glyph-like mark anywhere, no logo, no livery, no number.
3. Someone from the trade finds nothing wrong: box proportions, corner castings, stacks corner on corner, the spreader on four corners, ropes straight, cranes on their rails, a coherent hull, no wake on a ship at anchor.
4. No person, and nothing that reads as one.
5. The composition numbers hold within 1 % (ship, waterline, horizon, type zone, melt zones), and the type zone measures L 0.85 or more everywhere.
6. A second hue from a real object is present, and nothing is amber or yellow.
7. Laid on `#f3efe6` with its edge treatment, a melt shows no band and a plate reads as a print, not a sticker.
8. Pairs: the diff mask is black wherever light did not change, and the two takes crossfaded at half opacity show no doubled edge at 200 % zoom.
9. Seen with the others at thumbnail size, it belongs to the same film. If one frame jumps out, it is regenerated with K01 as the style reference.

Films add: first frame identical to the start still, light state at the end matching the end still, a stable type zone, no warping, no visible loop in the water. The cloth adds: a still of the sim and a still of R1 that cannot be told apart at thumbnail size.

## 11. Considered and not commissioned

| Asset | Why not |
|---|---|
| K05, the Asia end (gain 1) | It would picture a procurement office the page cannot show for real, and Asia clichés are hard to avoid |
| K06, night shift (gain 2) | A third dark frame; the page allows two |
| K07, after the meeting (gain 4) | It implies a member meeting that has not happened yet |
| K09, gable and box (the name) | Heritage architecture drifts towards the landmarks and costume the owner ruled out; the cloth carries the name |
| K10, seal on cloth (joining) | A second cloth would weaken the one |
| M1, a hero loop; M2, a footer loop | The cloth is the page's only loop; a moving hero would compete with the headline and cost bytes |
| Historical engraving for the name | The heritage look is ruled out; the cloth and sourced words carry the history |
| Portraits of founders, members or the team | Real photography only, with releases, when the owner decides |

## Tool notes

- Use one generator for the whole set if you can, at its largest native size, in the nearest ratio, with a fixed seed. Once K01 is approved, use it as the style reference for every other still (Midjourney: `--sref` with the K01 URL, `--style raw`, `--stylize 50` to 100, negatives after `--no`; other tools: the image as style or reference input at moderate strength).
- Plan on a 2 to 2.5x detail-preserving upscale for full-bleed frames: delivery sizes cover 2x screens. The page's grain plate hides the softness that adds.
- For pairs, derive the second take in compositing or with a masked image-to-image pass at low strength. Never prompt the second state from scratch.
- For M0, use an image-to-video model with first and last frame conditioning, generate at its native resolution, upscale with a temporal upscaler, then regrade with the LUT and match the first frame to `K01-a` exactly.
