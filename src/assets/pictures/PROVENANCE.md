# Approved retakes, 4 December 2026

The hero lights, quay, harbour, empty berth, share card and joining letter were prepared for the owner’s approved local build. The WebP files here are working masters. The site serves responsive AVIF and WebP derivatives.

| Delivered take | Dimensions | File bytes | Grade |
|---|---:|---:|---|
| `k01-a-dusk-take4.webp` | 3840 × 1707 | 2,319,884 | Pass |
| `k01-b-lit-take4.webp` | 3840 × 1707 | 2,317,902 | Pass |
| `k02-a-dusk-take2.webp` | 1440 × 2560 | 1,391,076 | Pass |
| `k02-b-lit-take2.webp` | 1440 × 2560 | 1,392,054 | Pass |
| `k04-a-dusk-take3.webp` | 3840 × 1536 | 3,012,576 | Pass |
| `k04-b-lit-take3.webp` | 3840 × 1536 | 3,012,224 | Pass |
| `k04-m-a-dusk-take2.webp` | 1600 × 1200 | 1,259,992 | Pass |
| `k04-m-b-lit-take2.webp` | 1600 × 1200 | 1,260,428 | Pass |
| `k11-harbour-take3.webp` | 3840 × 1646 | 859,964 | Pass |
| `k11-m-harbour-take2.webp` | 1440 × 1800 | 735,178 | Pass |
| `k12-empty-berth-take3.webp` | 2400 × 1600 | 2,013,474 | Pass |
| `s1-share-take2.jpg` | 1200 × 630 | 39,426 | Pass |
| `n2-letter-take1.webp` | 960 × 1200 | 115,866 | Pass |

## Source and treatment

- **K01 and K02.** The previous graded desktop Take 3 and phone Take 1 supplied the registered base. A local finishing pass softened the water contact, added a broken hull reflection and a small bow wake, and applied coastal haze. Both lit files use the exact positions of the nine points in the approved direction proof. Bridge, deck and mast were composited in three layers. The dusk and lit geometries are identical.
- **K04.** A new generated dusk plate used the site’s K01 Take 3 as visual reference. The source generation was `exec-ae6907da-f241-4ba8-a562-2dab0f28f409.png`. The site grade was applied before the water trim. The lookout, spreaders, suspended booms, rail bogies, fenders and hull contact were reviewed in the plate. The lit take adds lamps at the visible fixtures, bridge glazing and small light pools. Desktop and phone are separately composed crops of the same plate.
- **K11.** The existing desktop Take 2 and native phone Take 1 were reframed around the ship and two cranes. A smooth dark-water trim protects the footer text.
- **K12.** The prior Take 2 was the visual reference for the new empty berth, generation `exec-4f4b4d8f-772f-490a-98a6-9832bc83ed23.png`. The site grade, lower-edge water extension, slate water trim and mobile crop preserve the whole foreground bollard.
- **S1.** A crop of K01 lit Take 4 with the ink wordmark from `brand/kontorship-wordmark.svg`. A print exposure trim was applied before lettering. JPEG encoded at quality 85.
- **N2.** The selected letter image is the approved direction master from `exec-ad7a95d6-b551-44ea-96ee-ec83b1c69ac0.png`, referenced to K08. The shot brief was a blank sheet with a fountain pen under a single desk lamp in the same harbour office, with the working quay soft beyond the window. The production finish applied the site grade, restrained the warm pool and cooled the light beyond the window.
- **M0 v2.** The two six-second 24 fps films use K01 and K02 and the three registered light layers. A subpixel displacement moves the water surface and settles to its original position. Frame 143 was checked byte-for-byte against the resized lit master before lossy encoding. The browser displays the actual lit still after decoding it. Web files in `public/pictures/` are `m0-v2-desktop` and `m0-v2-phone`, each in H.264 MP4 and AV1 WebM. Desktop is 2560 × 1138 and phone is 1080 × 1920.

Generative stills used OpenAI’s built-in image generator. The tool supplied generation IDs. Model revision and seed were unavailable. Resizing used Sharp’s Lanczos3 resampler. All reference images were Kontorship working assets. [OpenAI Services Agreement](https://openai.com/policies/services-agreement/)

## Finishing evidence

The local production folder `.shots/approved-production/` contains the frame measurements, the full grade output, the film endpoint checks and the browser recordings. The grade checker applies the documented mean-lightness range for each named frame. Section 2 of `docs/visuals-brief.md` permits mean L up to 0.80 for K01 and K02.

### K04

```text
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

K04 quay, a new full-bleed continuous panoramic editorial photograph, landscape 5:2. Reference image sets the anonymous container feeder and exact film palette. Now 10 minutes later and darker. Tripod level across a European container terminal basin, broadside graphite feeder, bow left, white bridge aft on right. The ship is FLOATING in front of the quay, a clear soft hull/water contact and broken hull reflection. Quay behind the vessel, exposed at right. One or two accurate large rail-mounted ship-to-shore A-frame cranes stand ON the concrete behind it. Parallel lower gantry beams, A-frame towers, horizontal outreach boom over ship. No wheels in water. Compose all the action in the middle: crane top at y25%, upper quarter pale dusty oat and rose sky, horizon hidden by quay at 60%, hull foot at 64%, foreground bottom 36% horizontal rippling grey-teal harbour water getting dark. The ship and at least one complete crane in the centre 55% for mobile crop. Physically plausible moored ship and crane, restrained colour with weathered freight boxes. A few discernible unlit fixtures along the quay and crane and on the bridge for later relighting. No lit lamps, no readable numbers, no lettering, no people, no labels. Normal perspective. No coloured spotlight effects. Photographic texture and gravity.
```

### K12

```text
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

Rephotograph the supplied empty berth for K12. Same northern European basin and calm, a little before blue hour. Change viewpoint as if on a quiet pontoon looking diagonally ALONG AND ACROSS to a pier projecting from the left of frame, close enough to read one whole handsome, weathered black mooring bollard at x32% y54–62%. Large unbroken open sky top 40%, subtle pale rose, oat and pearl, no apricot or orange. Quay is a thin low wedge running from left edge to vanishing point x66% y54%, with fender and small receding bollards, parked ship-to-shore cranes across the distance. Lower leading edge of quay and its nearest fully visible bollard must end by y65%, open foreground water across the ENTIRE frame from y67% to 100%; subdued grey-teal rippled water, no foreground land. Horizon level, grounded objects, real physics. Empty berth, lights off, no ships, no people, no readable letters, labels, logos or flags. Photographic 3:2 landscape. This is a new framing from the same evening, think quiet empty seat after the ship has departed.
```

## Reference grade and harbour finishing

5 December 2026. Working masters delivered for owner review. The previous takes and their source credits are retained above. The lashing detail and office-lamp frames supplied by the owner guided the colour judgement. Their pixels were not incorporated into these frames.

Each still comes from the registered Kontorship source listed below. Finishing used Sharp 0.35.6 and libvips 8.18.8, a continuous luminance curve and an OKLab chroma adjustment. No new generative prompt, model, upscaler or seed was used. The base photographic generation and terms are recorded with the source takes. The sky keeps its paper shoulder. Local shaping retains texture on steel and water. The quay and harbour each have their own treatment at the waterline.

The desktop and phone hero preserve the approved Take 3 composition and native phone framing. The contact edge and the broken reflections are registered between dusk and lit. Four genuine bridge windows, four deck lamps and the masthead light successively. On the quay the three visible desktop lamps illuminate only unobstructed surfaces. For the last harbour frame the distant waterfront is almost one stop later in the evening, with the upper pale sky and settled night water preserved.

The four M0 v5 encodes use the matching hero pair at 24 fps for 144 frames. The uncompressed last frame matches the resized lit still exactly. With FFmpeg 8.1.2, the largest mean channel error in the four decoded endings is less than two levels on the eight-bit scale. Browser playback ends on the lit still. The brightest graded hero points are within the 0.11 OKLCH chroma limit.

| Delivered master | Registered source | Dimensions | File bytes |
| --- | --- | ---: | ---: |
| `k01-a-dusk-take7.webp` | `k01-a-dusk-take4.webp` | 3840 × 1707 | 2,635,160 |
| `k01-b-lit-take7.webp` | `k01-b-lit-take4.webp` | 3840 × 1707 | 2,636,400 |
| `k02-a-dusk-take5.webp` | `k02-a-dusk-take2.webp` | 1440 × 2560 | 1,607,404 |
| `k02-b-lit-take5.webp` | `k02-b-lit-take2.webp` | 1440 × 2560 | 1,609,062 |
| `k03-dusk-take3.webp` | `k03-dusk-take1.webp` | 1800 × 3000 | 4,748,900 |
| `k04-a-dusk-take6.webp` | `k04-a-dusk-take3.webp` | 3840 × 1536 | 3,653,792 |
| `k04-b-lit-take6.webp` | `k04-b-lit-take3.webp` | 3840 × 1536 | 3,653,872 |
| `k04-m-a-dusk-take5.webp` | `k04-m-a-dusk-take2.webp` | 1600 × 1200 | 1,341,636 |
| `k04-m-b-lit-take5.webp` | `k04-m-b-lit-take2.webp` | 1600 × 1200 | 1,337,484 |
| `k08-office-take4.webp` | `k08-office-take2.webp` | 1600 × 2000 | 2,364,118 |
| `k11-harbour-take6.webp` | `k11-harbour-take3.webp` | 3840 × 1646 | 1,970,848 |
| `k11-m-harbour-take5.webp` | `k11-m-harbour-take2.webp` | 1440 × 1800 | 1,039,074 |
| `k12-empty-berth-take5.webp` | `k12-empty-berth-take3.webp` | 2400 × 1600 | 2,437,862 |
| `n2-letter-take3.webp` | `n2-letter-take1.webp` | 960 × 1200 | 750,840 |
| `s1-share-take4.jpg` | `s1-share-take2.jpg` | 1200 × 630 | 43,741 |
| `m0-v5-desktop.mp4` | K01 Take 7 | 2560 × 1138 | 184,582 |
| `m0-v5-desktop.webm` | K01 Take 7 | 2560 × 1138 | 119,567 |
| `m0-v5-phone.mp4` | K02 Take 5 | 1080 × 1920 | 91,750 |
| `m0-v5-phone.webm` | K02 Take 5 | 1080 × 1920 | 58,826 |

The local finish and measurements are in `.shots/harbour-colour-reference/`, including `quay-final/` and `hero-footer-final/`.

## K02 lamplight on the foredeck and water

The phone proof pairs the Take 5 dusk plate with Take 6 lit. The same nine lamps go on in the same order. Four deck fixtures also light nearby fittings, the upper strake and short reflections on the water. The source plates, local exposure masks and measurements are in `.shots/harbour-colour-reference/phone-light-option/`. The M0 v6 phone films use this registered pair and run for six seconds at 24 frames per second.

| File | Source | Dimensions | Bytes |
| --- | --- | --- | ---: |
| `k02-b-lit-take6.webp` | K02 lit Take 5 | 1440 × 2560 | 1,612,166 |
| `m0-v6-phone.webm` | K02 dusk Take 5 and lit Take 6 | 1080 × 1920 | 59,546 |
| `m0-v6-phone.mp4` | K02 dusk Take 5 and lit Take 6 | 1080 × 1920 | 93,333 |

The desktop and phone K04 crane mattes (Take 1) isolate the existing steelwork where the sky meets the page. They come from luminance measurements of desktop Take 5 and phone Take 4, which share registration with the final plates. Their source and extraction are recorded in `.shots/cloth-damask/crane-matte.mjs`.

## K11 deep-focus waterfront

Desktop Take 7 and phone Take 6 are new ImageGen harbour exposures, based on the approved feeder, A-frame gantries and K11's framing. The detailed working-quay study was `exec-3fffdd78-b5f6-4ed1-85de-040a179de82f.png`. The locked panoramic source, `exec-30c02a02-33d8-45bf-ab62-c3de41d103e3.png`, resolves the waterline, the gantries' suspended spreaders, the bridge windows and the warehouse doors. The skyline and ship retain pixels from that 1912 × 823 source. `exec-dd51e6f1-73a5-40f8-8f66-5196a1a66a80.png` extends the peripheral warehouses, sky and lower water at the approved scale. The project LUT and reference evening trim were applied before the final matte-water grade. No sharpening or inferred detail from the older soft K11 was used. Both crops come from the same photographic composition.

| File | Dimensions | Lossless master | 1× page AVIF |
| --- | --- | ---: | ---: |
| `k11-harbour-take7.webp` | 3840 × 1646 | 2,206,162 bytes | 16,098 bytes |
| `k11-m-harbour-take6.webp` | 1440 × 1800 | 915,754 bytes | 6,079 bytes |

The skyline measures 113.7 CSS pixels at 1440. In the lower text zone, the worst-pixel contrast against the paper-coloured footer type is 11.15:1 on desktop and 11.8:1 on phone. The working negative, grading recipe and real-page comparison are in `.shots/k11-focus/`.


## Clear Horizon edition (Gemini Pro Image + v3 Hasselblad Daylight Grade), 11 December 2026

Generated via Antigravity built-in Gemini image model (`image-generator`) under Google Terms of Service, finished in 16-bit/sRGB linear OKLab with `scripts/apply-grade-v3-clear.mjs` and `scripts/build-8k-hero-and-native-set.mjs` (Sharp 0.35 / libvips 8.18, FFmpeg 8.1.2). No real carrier logos, ship names, IMO numbers or identifiable private persons appear.

| Delivered master | Source / Registration | Dimensions | Grade check (`check-grade-v3.mjs`) |
| --- | --- | ---: | --- |
| `k01-a-clear-take9.png` | Gemini 250mm telephoto `k01_ulcv_telephoto_clear_1796984227433.jpg` + 4 native `2172×724` ocean-wave donor plates (`HERO_STERN = 0.7247`, zero top white fade) | 7680 × 3414 | Pass |
| `k01-b-sunlit-take9.png` | Gemini registered golden-sunbreak edit `k01_ulcv_telephoto_sunlit_1796984247204.jpg` + 8K wave donor plates | 7680 × 3414 | Pass |
| `k02-a-clear-take8.png` | Registered `9:16` Retina composition of `k01_ulcv_telephoto_clear_1796984227433.jpg` + wave donor plate (zero top white fade) | 1800 × 3200 | Pass |
| `k02-b-sunlit-take8.png` | Registered `9:16` golden-sunbreak edit `k01_ulcv_telephoto_sunlit_1796984247204.jpg` + wave donor plate | 1800 × 3200 | Pass |
| `k03-clear-take4.png` | Gemini `k03_raw_clear_1796935665190.jpg` (pristine 40ft container under white RMG portal) | 1800 × 3000 | Pass |
| `k04-a-clear-take8.png` | Gemini orthogonal `k04_ortho_clear_1796983694501.jpg` (24,000-TEU ULCV + flat-boom white/navy Megamax cranes) | 3840 × 1536 | Pass |
| `k04-b-sunlit-take8.png` | Gemini registered golden-sunbreak edit `k04_ortho_sunlit_1796983752620.jpg` | 3840 × 1536 | Pass |
| `k04-m-a-clear-take7.png` | `4:3` native mobile composition of `k04_ortho_clear_1796983694501.jpg` | 1600 × 1200 | Pass |
| `k04-m-b-sunlit-take7.png` | `4:3` native mobile composition of `k04_ortho_sunlit_1796983752620.jpg` | 1600 × 1200 | Pass |
| `k08-office-take5.png` | Gemini `k08_office_clear_1796935866278.jpg` (sunlit oak & glass MD office over Megamax quay) | 1600 × 2000 | Pass |
| `k11-harbour-take8.png` | Gemini `k11_modern_harbour_1796983723247.jpg` (5 horizontal-boom white Megamax cranes + `#0F2238` ultramarine water) | 3840 × 1646 | Pass |
| `k11-m-harbour-take7.png` | Matching phone clear-horizon crop of `k11_modern_harbour_1796983723247.jpg` | 1440 × 1800 | Pass |
| `k12-empty-berth-take7.png` | Gemini `k12_modern_berth_1796983733711.jpg` (spotless concrete pier, matte-graphite bollard, distant white Megamax cranes) | 3600 × 2400 | Pass |
| `k12-m-empty-berth-take2.png` | Matching phone clear-morning berth crop of `k12_modern_berth_1796983733711.jpg` | 1440 × 2240 | Pass |
| `n2-letter-take5.png` | Gemini `n2_joining_glass_room_portrait_1796983853237.jpg` (sunlit glass-and-oak harbourside signing room matching `K08`) | 1600 × 2000 | Pass |
| `n2-m-letter-take2.png` | Gemini `n2_joining_glass_room_landscape_1796983869544.jpg` (matching `3:2` sunlit glass-and-oak harbourside room) | 1800 × 1200 | Pass |
| `s1-share-take5.jpg` | `1200 × 630` crop of `k01-b-sunlit-take9.png` with `#14181F` vector wordmark | 1200 × 630 | Pass |
| `m0-v8-desktop-web.{mp4,webm}` | 144-frame 24 fps BT.709/sRGB H.264 + SVT-AV1 golden-sunbreak sweep between `K01-a` Take 9 and `K01-b` Take 9 | 2560 × 1138 | Pass |
| `m0-v8-phone-web.{mp4,webm}` | 144-frame 24 fps BT.709/sRGB H.264 + SVT-AV1 golden-sunbreak sweep between `K02-a` Take 8 and `K02-b` Take 8 | 1080 × 1920 | Pass |

### Hero water retouch, 11 December 2026

The retouch uses the registered Clear Horizon exposures above and the four existing water donors from the 7 December harbour retake. One continuous texture field carries the ripples from the horizon into the foreground. The original photograph supplies the sky, vessel and nearby wake. The colour profiles and film matrix, primaries and transfer curve are embedded in the delivered files.

| Asset | Derivation | Size |
|---|---|---|
| `k01-a-clear-take10.png` and `k01-b-sunlit-take10.png` | K01 Take 9 with the continuous desktop water composite | 7680 × 3414 |
| `k02-a-clear-take9.png` and `k02-b-sunlit-take9.png` | K02 Take 8 with the corresponding portrait composite | 1800 × 3200 |
| `m0-v9-desktop-web.{mp4,webm}` | 144 frames at 24 fps from both K01 Take 10 exposures | 2560 × 1138 |
| `m0-v9-phone-web.{mp4,webm}` | 144 frames at 24 fps from both K02 Take 9 exposures | 1080 × 1920 |

### Hull contact retouch, 11 December 2026

The shared telephoto source supplies the traced hull and a soft luminance sample of the wake. The existing water donors carry the ripples up to the silhouette. The new contact shadow and wake share that texture.

| Asset | Derivation | Size |
|---|---|---|
| `k01-a-clear-take11.png` and `k01-b-sunlit-take11.png` | Desktop retouch at the registered vessel silhouette | 7680 × 3414 |
| `k02-a-clear-take10.png` and `k02-b-sunlit-take10.png` | Corresponding portrait retouch | 1800 × 3200 |
| `m0-v10-desktop-web.{mp4,webm}` | 144 frames at 24 fps from both K01 Take 11 exposures | 2560 × 1138 |
| `m0-v10-phone-web.{mp4,webm}` | 144 frames at 24 fps from both K02 Take 10 exposures | 1080 × 1920 |

### Water contact and full-frame light transition, 11 December 2026

The sunlit K01 Take 11 crop provided the input for the waterline edit. The edit supplies the bow wave, broken reflection and stern wash. The same registered retouch appears in both exposures and portrait framing, with the morning colour drawn from the clear still. The film starts and ends on those paired stills. The full frame changes light in the local proof.

| Asset | Derivation | Size |
|---|---|---|
| `k01-a-clear-take12.png` and `k01-b-sunlit-take12.png` | Registered waterline retouch of K01 Take 11 | 7680 × 3414 |
| `k02-a-clear-take11.png` and `k02-b-sunlit-take11.png` | The same retouch registered in the portrait framing | 1800 × 3200 |
| `m0-v11-desktop-web.{mp4,webm}` | 144 frames at 24 fps from both K01 Take 12 exposures | 3200 × 1422 |
| `m0-v11-phone-web.{mp4,webm}` | 144 frames at 24 fps from both K02 Take 11 exposures | 1080 × 1920 |

Retouch direction. The exact vessel and the horizon stay registered. Small waves partially cover the red boot stripe. Subdued grey foam breaks at the bow and a pale propeller wake spreads behind the stern. Ripples interrupt the reflection under the hull.

### Wider quay framing, 11 December 2026

The ImageGen retake `exec-e2b074a5-5338-4844-b8db-b8a639728cad.png` used the sunlit K04 Take 8 as a reference. It shows the full vessel at a working berth from farther across the basin, with clear crane bracing and reflections in the foreground. The desktop master keeps the native frame. The phone crop frames the working crane and stern. A slight exposure and colour grade makes the earlier light state from the same pixels.

| Assets | Size |
|---|---|
| `k04-a-clear-take9.png` and `k04-b-sunlit-take9.png` | 1983 × 793 |
| `k04-m-a-clear-take8.png` and `k04-m-b-sunlit-take8.png` | 1056 × 792 |

### Quay sky and closing harbour, 11 December 2026

The K04 Take 3 mattes follow the steel and fine rigging in desktop Take 9 and its phone crop. They key the crane pixels against the nearby sky. Desktop Take 10 and phone Take 9 lighten the upper blue sky from those registered takes. The silhouette stays registered during the light change.

The new K11 uses the 1915 × 821 harbour exposure from ImageGen `exec-a05c9a03-f765-4261-893b-3d0dd9a6d28e.png` at its original scale in the centre. The outpaint `exec-804d80cd-eaa7-48a7-a81c-2354d3c4fcb1.png` extends the shore, sky and sea. The finish matches the upper sky to Daylight Chalk, warms the horizon and brings the dark ripples toward Harbour Navy under the footer lettering. The phone crop takes the working harbour from the same finished frame.

| Asset | Size |
|---|---|
| `k04-a-clear-take10.png` and `k04-b-sunlit-take10.png` | 1983 × 793 |
| `k04-m-a-clear-take9.png` and `k04-m-b-sunlit-take9.png` | 1056 × 792 |
| `k04-crane-matte-desktop-take3.webp` | 1983 × 793 |
| `k04-crane-matte-phone-take3.webp` | 1056 × 792 |
| `k11-harbour-take9.png` | 2880 × 1234 |
| `k11-m-harbour-take8.png` | 1224 × 1224 |
