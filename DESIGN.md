# DESIGN.md, version 2

The design contract for the rebuild of kontorship.com. It replaces the look of `DESIGN.md` version 1 entirely: palette, type, grid, layout, motion, pictures and the signature. Process and scope still live in `AGENTS.md`; every word on the page still lives in `src/data/site.ts` and comes from `.agents/source-teaser.md`. Approved by the owner on 2026-12-03; it is the only design source. Version 1 is kept, for reference only, in `.shots/v1-backup/`. The picture, film and cloth brief is `docs/visuals-brief.md` (shared with the owner's designer as the doc "Kontorship visuals brief v2").

Signed by the executive creative director on 2026-12-03, merging four art directors' reviews (cinematic, editorial, systematic, Webby jury) of three proofs. The picked proof, improved with the council's notes, is `.shots/v2-direction/proof/index.html`. Its measured numbers are at the end of this file.

## Brief

- Subject: Kontorship, a buying alliance for independent freight forwarders. Members pool their volume and buy ocean freight as one. The name joins Kontor (a trading post of the Hanseatic League) and -ship.
- Audience: owners and managing directors of independent, small and mid-sized European forwarders who import full containers from Asia. Practical people, often on a phone or a 1366 by 768 laptop, allergic to startup talk.
- Job: make that owner understand and believe the offer in ten seconds, then apply for a founding seat.
- Bar (owner): as good as or better than parloa.com, taktile.com, gozauber.com and juna.ai. The owner rejected v1 (dark page, giant fitted grotesque, visible rails, amber square markers, cloth everywhere) as sloppy and not premium. v2 is warm editorial, "Zauber meets Parloa": it must feel like a private bank or a fine publisher.

## Concept card

```
Idea:        One evening in the harbour. The paper is the sky. Independent forwarders work alone at dusk;
             Kontorship is the moment the harbour's lights come on together.
Story:       Every picture is a few minutes later than the one before, in one film and one grade:
             the ship as its deck lights come on (hero), one closed box left in the cold (the problem),
             the quay as the lamps come on over boxes loaded together (how it works), the cloth in warm
             side light (the name), the owner's office with the desk lamp on (who it is for),
             the whole harbour lit at night (apply, into the footer).
Meaning:     Many weathered colours held together: every box on the ship is a member's colour.
             Light comes on only where boxes stand together. The lone box is never lit.
Accent:      Amber is lamplight. It appears only where something is lit or answers you.
Signature:   The cloth, once, in "The name": undyed wool in the paper's own colour, held at four posts
             (the Kontore), that the four posts take up together, and that answers your pointer like air
             without ever pulling free.
Emotion:     Calm, exact, expensive. A peer who has nothing to prove.
Motion verb: Light. Things are lit, they settle, they breathe. Nothing bounces, slides or spins.
Screenshot:  The first screen: a calm 60 px serif headline in a pale sky that is the page itself, and far
             below on the right a laden ship of many colours whose stern stands on the text margin.
```

Why this and not the AI default: warm cream plus a serif is now a template look. What lifts this page out of it is not the paper or the fonts. It is real colour cinema with one meaning (many colours, one ship), one accent with a reason (lamplight), and one physical object you can touch (the cloth). Every decision below protects those three.

## Where the council disagreed, and what is decided

| Question | Council | Decision | Why |
|---|---|---|---|
| Base proof | All four picked harbour-light (7.4 to 7.6) | harbour-light, rebuilt on publisher's calibration, with merchant-house's footer lockup | Only proof with a first screen at Zauber and Parloa's level at real viewport sizes, and the only picture that carries the brand idea |
| Ship position | Cinematic: stern on the left text margin. Editorial, systematic, Webby: ship in the right half, bow towards the headline | Right half, bow towards the headline, stern exactly on the right text edge at every width | Diagonal composition (type top left, ship low right) cures the left-heavy hero. The frame is sized by its height and positioned by the stern, so the alignment is exact from 1024 to 2560 px, not lucky at 1440 |
| Hero height | 104 to 124svh | `max(700px, 108svh)` | Ship fully inside the fold at 1280 by 720 (measured waterline at y 532) |
| The 40-word lead | Cinematic, Webby: all of it leaves the hero. Editorial, systematic: keep the first sentence | The first sentence stays in the hero; the other two open the page under the picture as a serif standfirst | The H1 does not say what Kontorship is. "Kontorship is a buying alliance for independent freight forwarders." does, in ten words. No word changes; the split needs the owner's yes |
| Nav | Cinematic: three links. Editorial, systematic: wordmark only. Webby: two links | Wordmark only while the hero's actions are on screen. Once they leave, the links and the one button arrive. The button steps aside while the form is in view | One primary per screen and no label twice on one screen, at every width, with wayfinding everywhere else |
| Hero motion | Cinematic, editorial: a one-shot film. Webby, systematic: a still pair crossfade. Cinematic: an optional loop | Launch with a pixel-registered still pair crossfaded once (2400 ms, no scale). The film M0 is the upgrade: it starts on the dusk still and holds on its lit last frame. No hero loop | The proof's ghosted mast came from a scale settle on two takes; registration and no scale remove it. The cloth stays the only thing on the page that loops |
| Uses of the light device | Hero only, hero and band, or hero, band and office | Twice: the hero (arrival) and the How it works band (together). The problem door is never lit; the office is a still | Twice is a device, three times is a tic. The unlit door is the idea's negative |
| Problem spread | Publisher: statement foot-locked to the plate. Cinematic: pains packed from the top | Both: pains are packed (40 px apart), the statement follows at 64 px, and the plate takes its height from that text block | Top and foot locks hold exactly (measured 0.0 px) without stretching a list to fill a picture |
| Pains and gains | Systematic: repeat each pain above its gain | The problem uses a numbered list. Member gains uses four illustrated panels in its own chapter | Each benefit has space for its illustration and full explanation |
| Joining | Cinematic: a ruled ledger. Others: no rules | Spacing and aligned type group the four steps | The owner rejected rules between chapters |
| Kontore labels | Editorial: no uppercase anywhere. The other three: uppercase for the four names only | Uppercase for the four Kontore names only, 12 px, +0.08em | Cartographic lettering on an object, not an eyebrow |
| Cloth geometry | True geography (editorial, Webby) or a plain square (cinematic, systematic) | A rectangle whose corners stand in true compass relation: Bergen north-west, Novgorod north-east, London south-west, Bruges south-east. Not to scale | Each corner is honest about direction, and the cloth stays a cloth, not a map. True distances would put London and Bruges 60 px apart |
| Cloth arrival | Webby: posts light up one by one. Cinematic: the four take the weight together | Together | The alliance is simultaneous, and a sequence would imply a chronology the sources do not give |
| A woven k on the cloth | Systematic: yes | No | "The cloth printed with the logo" is on the never list; the house mark lives in the footer |
| Phone hero frame | 4:5 or 9:16 | Native 9:16 | The phone hero is measured at 390 by 911 px; 4:5 cannot fill it |
| Desktop hero frame | 3:2 or 21:9 | A 2.25:1 delivery (5760 by 2560), made from a 16:9 or 2:1 generation by extending calm sea and sky | Height-sized and stern-positioned, the frame must reach the left edge at 1280 by 720 and the right edge at 2560 by 1440. The proof needed exactly this canvas |
| Seal on cloth plate (K10) | Editorial: yes | Not commissioned | A second cloth would weaken the one |
| Form surface | Cinematic: a surface-tone card | On paper, fields underlined | The lanes card is the page's one object surface |
| Footer | On paper, or on the last picture | K11 melts in after the form and the footer type sits on its calm dark water. Until K11 arrives, the footer is on paper | Bookends the evening; it is the second and last dark moment |
| Captions | Publisher: "Plate n" | None, except the cloth's history label and the colophon | Captions only where they add information |

## Voice

Unchanged from version 1. A forwarder talking to a forwarder across a desk. Peer, not vendor.

- The teaser's sentences are kept wherever they are already blunt. No fact is added, removed or softened.
- Trade words go unexplained: FCL, boxes, rolled, lanes, carriers, terms.
- Every promise carries its condition right beside it, same size, same colour ("Subject to credit approval.").
- "Alliance" always arrives as "buying alliance" on first use in a section.
- One action, one name: "Apply for a founding seat". Never "Get started", never "Join".
- A heading that is a sentence ends with a full stop. No exclamation marks, no questions, no em or en dashes, sentence case, no sentence used twice.
- It never says: platform, solution, ecosystem, community, journey, mission, disrupt, empower, unlock, seamless, AI. It never promises a rate, a saving, a percentage, or a date beyond "early 2027". It never pretends the form works.
- Lines that are ours and not the teaser's are few and dry, and are listed in `site.ts` under `ours` for the owner to approve.

New in version 2:

- Sentences may be split across places (the hero lead) but never reworded. Each multi-sentence heading, pain or statement is set one sentence per block, so no line break ever crosses a sentence ("Carriers want their money up front. / Your customers pay weeks later.").
- Typographic apostrophes and quotes only. German words used as foreign words (Kontor, Kontore, Hausmarke) go in `<span lang="de">`.
- Non-breaking spaces keep a function word with its noun where a break would strand it ("the&nbsp;big players", "That&nbsp;is their&nbsp;strength.").

## Palette

| Token | Hex | Role | Contrast on paper (measured) |
|---|---|---|---|
| `--paper` | `#f3efe6` | The ground, and the exact colour every picture melts to | |
| `--surface` | `#ebe5da` | One object surface: the lanes card. Nothing else | |
| `--ink` | `#1d1a16` | Headings, lead, labels, the primary button | 15.1:1 (13.8:1 on surface) |
| `--ink-2` | `#4a433b` | Body text, the launch line, secondary links | 8.5:1 (7.8:1 on surface) |
| `--mute` | `#6b6156` | Numerals, notes, colophon, the quiet half of a two-tone statement | 5.3:1 (4.8:1 on surface) |
| `--line` | `#d6cdbd` | Interior lines in elements such as the timetable and tab controls | decorative |
| `--field` | `#8c8478` | The underline that marks a form field | 3.2:1 (non-text minimum 3:1) |
| `--amber` | `#e8a020` | Lamplight. See the rules below | 1.9:1: never text |

- Paper is flat: no texture, no gradient, no noise. Grain belongs to pictures only.
- No shadows anywhere, except the cloth's contact shadow. No borders on pictures, no rounded pictures. Radius: 3 px on buttons, 4 px on the lanes card, 0 elsewhere. Brand alone has its own exceptions, listed in “Brand on the Collins case mechanism”.
- The quay photograph leads into the dark buying spread. One member portal opens on paper, followed by navy Member gains. The name chapter is navy across its full width. The footer lettering sits over the harbour water.
- Selection: amber background, ink text. Caret: ink.

### Amber is lamplight

- At rest, at most one amber element per screen. A response to the visitor (a hover, a focus, a lit post) may add one more while it lasts.
- It is a lamp (a point of light) or a 2 px thread, never a rule, divider, border, outline, focus ring, fill behind text, square marker, or text.
- Every use on the page:
  1. The 2 px underline of the hero's "How it works": the first lamp, the way in. The only amber on the first screen.
  2. The primary button's hover fill, with ink text (7.8:1).
  3. The 8 px lamp beside "At launch" in the lanes card: the lane that is lit.
  4. The 2 px selvedge thread along the cloth's lower edge: the page's one larger amber moment.
  5. A Kontor post's 6 px point while it is hovered, focused or tapped.
  6. Text selection.
- Inside pictures nothing is amber or yellow: no ochre or mustard boxes, no sodium-yellow skies. Lamps in pictures stay at or below OKLCH chroma 0.11, so the page's amber is always the brightest light.

## Type

Two families, five files, all free, all self-hosted. Weights 390 to 500 only; no bold.

| Family | Licence | File | Size | Used for |
|---|---|---|---|---|
| Newsreader (Production Type) | SIL OFL 1.1: modification, instancing and self-hosting allowed | `nr-roman-opsz60-wght390.woff2`, a static instance cut with fontTools at opsz 60, wght 390, Latin | 24.3 KB | H1, H2 ("Newsreader Display") |
| | | `nr-roman-opsz28-wght400.woff2`, opsz 28, wght 400 | 23.9 KB | Standfirst, pains, statements, H3, numerals, step and gain titles ("Newsreader Deck") |
| | | `nr-italic-opsz40-wght380.woff2`, italic, opsz 40, wght 380 | 26.1 KB | One line only: "Kontor plus ship, as in partnership." Loaded when the name section nears, never preloaded |
| Switzer (Indian Type Foundry, Fontshare) | ITF Free Font License 2.0: free for commercial use, self-hosting allowed; no modification, subsetting or format conversion; no redistribution, which includes a public repository | Official `Switzer-Regular.woff2` and `Switzer-Medium.woff2`, unmodified, with the licence file beside them | 16.7 KB, 19.6 KB | Lead, body, UI, labels |

- Preload: Newsreader Display, Switzer Regular, Switzer Medium (60.6 KB). Deck loads on first use below the fold; italic only near the name section. All five: 110.6 KB.
- If the repository will ever be public, Switzer must go first: swap in Hanken Grotesk (OFL, variable 400 to 500, 33.9 KB Latin), already tested in the type lab. Never serve Fontshare's API in production.
- Fallbacks are metric-matched so nothing shifts: `'Serif Fallback'` is Georgia at size-adjust 100.4%, ascent 73.2%, descent 26.4%; `'Sans Fallback'` is Arial at size-adjust 103.6%, ascent 94.6%, descent 24.1%, line-gap 8.7%. `font-synthesis: none`, `font-display: swap`.

| Token | Face | 390 px | 1440 px | Line height | Tracking | Use |
|---|---|---|---|---|---|---|
| `--t-h1` | Display | 44 (40 below 390) | 84 | 1.04 | -0.012em | The H1 only (raised from 60 by the owner, 2026-12-04) |
| `--t-h2` | Display | 32 | 48 | 1.08 | -0.01em | Section headings |
| `--t-italic` | Italic | 28 | 36 | 1.15 | -0.005em | "Kontor plus ship, as in partnership." once |
| `--t-st` | Deck | 24 | 30 | 1.2 | -0.006em | The problem statement; the three "Not" lines |
| `--t-deck` | Deck | 21 | 26 | 1.25 | -0.004em | Standfirst, pains, H3 (portal, lanes, steps), numerals, first markets |
| `--t-lead` | Switzer 400 | 17 | 19 | 1.5 | 0 | Leads, the hero's first sentence, form inputs |
| `--t-body` | Switzer 400 | 16 | 17 | 1.6 | 0 | Body |
| `--t-small` | Switzer 400 and 500 | 14 | 14 | 1.5 | 0.005em on UI | Launch line, notes, labels, buttons, links, colophon |
| `--t-kontor` | Switzer 500 | 12 | 12 | 1 | +0.08em, uppercase | The four Kontore names on the cloth. The page's only uppercase |

The shared sizes interpolate between 390 and 1440 px and stop at the desktop value. The illustrated Member gains panels set their titles in Newsreader Deck at `clamp(24px, 2.48vw, 36px)` with 1.12 leading and `-.024em` tracking. Their descriptions use Switzer at 17 px on desktop and 16 px in the stacked layout, both with 1.49 leading.

Joining uses Newsreader Deck at 19–24 px for step titles, with 1.18 leading. The 16 px numerals share the title's first baseline. Descriptions use the shared Switzer body size with 1.45 leading and a measure of at most 40ch.

Rules:

- Every text box is trimmed: `text-box: trim-both cap alphabetic`. All spacing is measured from cap height to baseline. Firefox, which lacks it, gets the same values through fallback margins checked in the QA pass.
- `text-wrap: balance` on headings and on every sentence block; `pretty` on paragraphs. Each sentence of a heading, pain or statement is its own block.
- Numerals are Deck, mute, lining and tabular. They hang: right-aligned, 24 px left of their text, inside the gutter or the margin, never a column away. On phones they sit in a 32 px column inside the margin.
- No eyebrows, no section numbers, no "Plate n" captions, no tracked labels except the Kontore.
- Measure: leads at most 34em, body at most 31em.
- The wordmark is always the SVG from `brand/`, 124 px wide on desktop, 108 px on phones, never squeezed or recoloured except to ink or paper.

## Grid and spacing

- 12 columns, 20 px gutters, content capped at 1184 px, centred.
- Side margin `--m: clamp(24px, 13.6vw - 67px, 128px)`: 24 px at 390, 72 at 1024, 107 at 1280, 128 from 1440 (368 at 1920 because of the cap). Never under 72 px from 1024 up.
- Column lines at 1440: column 1 at 128, column 2 at 228, column 7 at 730, column 8 at 830; the right text edge is 1312.
- At 1440 px the outer left edge at 128 px anchors headings, the standfirst and plates. The split leads, pains and form start on column 8 at 830 px. Member gains aligns its heading and panel group to the outer edge. The titles and explanations share the same inset within each panel.
- Breakpoints: phone up to 760 px (one column), tablet 761 to 1100 (12 columns; the hero text and standfirst span columns 1 to 9), desktop from 1101, and a reflow rule below 360.

| Token | Desktop | Phone | Use |
|---|---|---|---|
| `--s-sec` | 224 | 112 | Clear distance from the last content in one chapter to the first in the next |
| `--s-melt` | 112 | 64 | After a picture that melts (the melt already counts as air) |
| `--s-head` | 64 | 32 | Heading block to its content |
| `--s-block` | 40 | 32 | Between pains, between the hero's blocks |
| `--s-hang` | 24 | 20 | Numeral to its text |
| steps | 8, 16, 20, 24, 32 | same | Within a block |

- Head formulas never repeat in neighbouring sections: split head (heading left, lead on column 8, last baselines locked) for the problem; stacked head over a band for How it works; centred for What Kontorship is not; text beside an object for the name; text beside a plate for who it is for; a row for joining; sticky text beside a form for apply.
- Words per screen: about 36 on the first screen (measured), median 40, never above 90.

## The page, top to bottom

Section ids: `top`, `problem`, `how`, `not`, `name`, `who`, `joining`, `apply`. Each item names its picture or motion.

1. **Nav** [`Nav.astro`]. Fixed, 64 px (56 on phones), transparent over the hero. While the hero's actions are on screen it shows the wordmark only. Once they have left: on desktop three text links (How it works, The name, Joining; Switzer 14/500, ink-2, a 1 px ink underline drawn on hover and on the section in view, `aria-current="location"`) and the small primary button (40 px, "Apply for a founding seat"); on phones the button only. The button steps aside (`display: none`) while the apply section is in view, so the form's own button is the only primary on screen. The nav hides on scroll down (after 80 px) and returns as solid paper on scroll up. Below 360 px it keeps the wordmark only. A skip link comes first.

2. **Hero** [`Hero.astro`], picture K01 pair (phone K02 pair), motion: entrance and the light.
   - The full-bleed picture is `max(700px, 108svh)` tall on desktop. Paper blends into the upper 42% of the sky on a half-cosine curve. The foreground blends back to paper across the bottom 31% on desktop and 27% on phone, where the ship sits lower in the photograph.
   - Desktop: the frame is sized by its height and positioned by the stern: `left: calc((100% + var(--wrap)) / 2 - var(--stern) * var(--pic-h) * aspect)`, with `--stern` the stern's x as a fraction of the file width. The stern stands on the right text edge at every width (1312 at 1440, 1173 at 1280, 952 at 1024, 1552 at 1920). Waterline at 68 % of the frame, mast top at 54 %.
   - Phone: a native 9:16 frame placed after the text and pulled up under it, so the ship's mast always starts 48 px under the launch line whatever the text height (the text block has `min-height: calc(.65 * pic-h - 48px)`, the frame `margin-top: calc(48px - .65 * pic-h)`).
   - Type, columns 1 to 7 (1 to 9 on tablets), in the sky; the H1 alone runs over columns 1 to 10 (the full measure on tablets) so each sentence keeps one line: H1 "Buy like a global player. / Stay independent." with its cap top at `max(132px, 20svh)` (180 at 900 tall; 112 px or 14svh on phones); 40 px; the first sentence of the lead in Switzer lead, ink; 40 px; the ink button and the "How it works" link with its amber thread (32 px apart); 24 px; the launch line in Switzer 14, ink-2, balanced. Below 360 px the button runs full width and the link sits under it.
   - Every glyph on the sky holds 4.5:1 against the darkest pixel behind it, in both takes (measured lowest: the launch line at 5.0:1 at 1280 by 720).
3. **From the hero to The problem.** The one-sentence introduction and actions share the sky with the headline. Use `--s-melt` from the end of the image to the problem heading.

4. **The problem** [`Problem.astro`], picture K03 (dusk only, never lit).
   - Split head: H2 "You do the hard work. / But you buy alone." in columns 1 to 7; the lead in columns 8 to 12, its last baseline locked to the H2's.
   - The spread, `--s-head` below: K03 as a hard-edged plate in columns 1 to 5; in columns 8 to 12 the four pains in Deck, each two sentence-or-clause blocks, numerals hung in column 7, 40 px apart; 64 px; the two-tone statement in `--t-st` ("The global forwarders don't have these problems, because they have scale." in mute, then "Until now, the only way to get that scale was to sell your company." in ink).
   - The plate stretches to the height of that text column, so its top meets the first pain's cap line and its foot meets the statement's last baseline (measured 0.0 px at 1024, 1280 and 1440). Its ratio therefore floats between 1:1 and 3:5; the picture is anchored at its foot (`object-position: 50% 100%`).
   - Phone: head, lead, the plate at 4:5 full width inside the margins, then pains and statement.

5. **How it works** [`How.astro`], picture K04 pair (the second and last use of the light), then two product vignettes built in HTML.
   - The scale statement has one shared interval above its cap line and from its last baseline to the quay's crane tips. Use `--scale-statement-gap`, 48–100 px. The sky begins transparently at the baseline.
   - At the change from the blue buying spread to the paper member portal, each ground gets half the chapter interval. The spread ends 112 px above the colour change, and the portal heading starts 112 px below it. On phones each side gets 56 px.
   - The full-bleed K04 band is 5:2, with a native 4:3 phone take. Paper blends into the pale blue sky over 37% of the picture on desktop and 39% on phone. A registered silhouette carries the crane steel through the sky. The water meets the dark section over the lower 20%. The paired exposure changes once when an eighth of the band is in view.
   - On harbour night the two teaser sentences about pooled volume and independent ownership form the lead under “Pool your volume. Buy as one.” Set them in Switzer lead with 12 px between paragraphs, beside the booking, pooled carrier terms and separate customer ledger on desktop. The container and reserved slot use the shared isometric equipment dimensions. After pooling, the same booking follows into Shipments.
   - One member portal follows on warm paper. The lane list uses an interior hairline between rows. Beside the confirmed route, two round ports meet a single curved run of ink at 16 px. Its amber lamp accompanies the launch status. The remaining two statuses appear in ink.
   - Member gains follows the portal on harbour night, using the four illustrated panels the owner selected in the 4734 proof on 6 December. The title and outer panel rule share the page grid. On desktop all four titles share a baseline. Hover previews an explanation, and choosing a panel holds it open. The credit condition uses the same size and leading as the explanation.
   - At compact widths, stack the four labelled rows and open the illustration and explanation inside the selected row. Each selection works by touch and native radio keys. In reduced motion the new panel takes its place immediately. The panel rules are internal to the control.

6. **What Kontorship is not** [`Not.astro`], no picture, no motion beyond reveals. The page's one centred moment and its typographic breath. H2 centred; `--s-head`; three blocks centred in columns 3 to 10, 64 px apart: the "Not" sentence in `--t-st`, ink ("Not another network."), then the rest of its paragraph in Switzer body, ink-2, centred, at most 30em.

7. **The name** [`Name.astro`], the signature: the cloth (see "The one cloth moment").
   - Desktop: text in columns 1 to 5: H2 "An old idea, rebuilt for today's trade"; `--s-head`; the history in Switzer lead ("Seven hundred years ago … under the protection of the alliance.", with `lang="de"` on Kontore); 40 px; "Kontor plus ship, as in partnership." in the italic, ink; 20 px; "The same idea, for independent forwarders." in body.
   - Harbour night extends across the chapter. The story is set in paper-coloured type beside the wool in columns 6 to 12. The headline cap aligns with the cloth stage. At 1440 the stage is about 614 by 448 px. London and the Steelyard are legible in the wool on first paint.
   - Selecting a corner pulls the wool over 480 ms. The first movement leads the change of impression. The city name, mark and history then change together in full ink while the wool is still moving. Scrolling carries the last complete frame. A preview follows deliberate pointer movement over a post. The still, reduced-motion and scriptless paths change directly to the complete selected print.
   - On a phone the story precedes a narrower impression. The city name, its history and all four labelled corners remain legible. The invitation below the mount reads “Choose a city for its story.”

8. **Who it is for** [`Who.astro`], picture K08 (a still, never lit by the page).
   - Text in columns 1 to 6: H2 "Made for owner-led forwarders"; `--s-head`; the paragraph in Switzer lead; 40 px; "First markets" in Switzer 14, ink-2, then the five markets as a vertical list in Deck, 18 px apart. On phones the links have 44 px hit areas with 6 px between rows. United Kingdom, Germany, Netherlands and Switzerland preset Country in the form. Nordics focuses the Country field.
   - K08 as a hard-edged 4:5 plate in columns 8 to 12. The H2's cap line stands on the plate's top edge. Nothing is stretched to its foot.

9. **How joining works** [`Joining.astro`]. A full chapter interval follows the preceding office plate or last market, whichever finishes lower. On desktop the lamp and letter sit on the left. On the right, each step's title and description share a left edge. Allow 12–16 px between the title's baseline and the description's cap line, and 28–36 px between steps. Align the application link to the step text. On a phone the heading and ordered steps precede a horizontal crop of the letter. The application link reflects the current availability of the form.

10. **Apply** [`Apply.astro`, `src/scripts/apply.ts`], then picture K11 into the footer.
    - Text in columns 1 to 5, sticky at `nav + 48 px`: H2 "Founding seats for early 2027"; 32 px; the lead; 24 px; "No obligation. Applying only opens the talk." in Switzer 14.
    - The form in columns 8 to 12, on paper: first the note "The form is not connected yet. Nothing is sent." in Switzer 14, ink-2; then the teaser's fields, 32 px apart. Labels in Switzer 14/500 ink with "Required" or "Optional" right-aligned in mute; inputs 48 px tall, text in Switzer lead (16 px minimum on phones), a 1 px `--field` underline, ink-2 on hover, a 2 px ink focus outline offset 4 px. Selects use a small ink chevron. Errors: on submit, then on blur; the bad field's underline turns 2 px ink and "Missing." or "Check this address." appears under it; the summary uses the teaser's two sentences in a `role="alert"`. A valid submit while unconnected says "Nothing was sent. The form is not connected yet." and offers the application as plain text with "Copy the text" (v1 behaviour, three transports in `site.apply.transport`).
    - K11 begins 20–32 px below the final action on the homepage and Brand. The pale sky blends from the paper into warm light at the horizon. The waterline sits above both footer rows on desktop and phone.

11. **Footer** [`Footer.astro`]. The homepage and Brand use the same K11 crop, fade and footer layout. The k-square lockup (mark 28 px, wordmark 108 px, 14 px apart) and "Legal notice and privacy" share a centre line. The alliance line and copyright share a baseline. The footer type is paper-coloured and holds at least 4.5:1 against the lightest water behind it. On phones the four items stack in one column, with legal and copyright last.

12. **404** (`404.astro`). Same nav. K12 (the empty berth) melting at its top, 72svh; on the paper above it, the H1 set at the H2 size: "No Kontor at this address." then "The Hanseatic League kept four great ones. This page was never among them." and the link "Back to the front page" with the amber thread (the only amber). Footer on paper.

13. **Legal** (`legal.astro`). Plain: same nav and footer, paper, H1 at H2 size, body in Switzer, no picture. `[NEED: ...]` stays visible until the owner supplies the operator and the privacy text.

## The one cloth moment

The name section contains one piece of undyed wool on harbour night. In the version approved on 5 December, the wool carries a short entry from the history of the Hanseatic League.

**What appears on the wool.** London is open when the page arrives. A large city name in Newsreader, a four-post mark, an italic “Hanseatic League” and a single sourced account in Switzer form one impression. All four entries come from `src/data/site.ts` and their sources are in `copy.md`. Bergen sits at the upper left, Novgorod at the upper right, London at the lower left and Bruges at the lower right. The positions represent their compass relationship. A fine amber selvedge follows the foot of the wool.

**Choosing a city.** Hovering on a corner previews its entry and brings the weight of the cloth toward the post. Leaving restores the chosen city. Clicking or tapping keeps that entry open. Tab reaches the selected post and the arrow keys change city within the group. Each control has its city name and the full history as its accessible description. A clear focus outline follows the active corner.

**Material and motion.** The four pins take up the wool on arrival. The arrival and the selvedge light take 2400 ms on the light curve. The pull toward a post takes 480 ms on the house ease. The only repeating motion is the seven-second draught. The live ink is made from the same letterforms as the still and follows the deformed cloth. Vertical scrolling remains available through the stage. While scrolling, the compositor carries the last rendered print. The weave resumes once the scroll settles or the visitor works with the cloth.

**Static edition.** The two C1 wool stills are rendered from the current fabric at the measured desktop and phone proportions with `scripts/cloth-still.mjs`. Text stays separate so every city can be read with reduced motion, forced colours, WebGL unavailable or JavaScript disabled. The wool ground sits two pixels inside the fabric silhouette, so the print stays legible through image decoding and the photograph retains its soft edges. The four corners use native radio inputs. Each city appears immediately at full ink. The physical-device performance targets remain 60 fps, 3 ms GPU and 2 ms script per frame, with the material bake under 50 ms.

## Motion

- One ease: `cubic-bezier(.14,.875,.33,.915)`. One named exception for light and the cloth's settle: `cubic-bezier(.45,0,.25,1)`.
- One ladder: 110 ms (press), 260 ms (colour, nav, captions), 480 ms (hover fills, underlines drawing, nav items arriving, a post lifting), 1120 ms (reveals, the hero entrance), 2400 ms (the light coming on, the cloth settling). The cloth's breath is 7 s. Nothing else, except the opening's own figures below.
- **Hero entrance** from first paint (CSS animation, not the load event): H1 line 1, line 2, the first sentence, the actions, the launch line rise 10 px and fade in, 1120 ms, staggered 120 ms. The picture is visible at first paint; it never fades in. When the opening plays, the picture is painted under its paper and the entrance starts as the paper lifts.
- **The opening** (owner, 2026-12-06; on every visit and on Brand too since 2026-12-07: "it is part of the experience"). Every visit to the home page and to Brand opens under paper. In the middle of the screen the house mark is loaded like a ship: 32 boxes in the k's square, four bays by eight tiers, in harbour navy with one box in each tier at half strength (`#8f959a`, used nowhere else). Each fades in while it drops 4 % of the square's side in 260 ms, one every 16 ms, from the foot up. The k is the paper where no box stands. The two top tiers wait for the fonts and the dusk still, 3.5 s at most. Then the gaps close and the half-strength boxes take the full navy in 300 ms: the mark, white on navy. 240 ms after the gaps start to close, the square draws back from its foot in 400 ms on `cubic-bezier(.42,0,1,1)` and leaves the k in ink. The k travels to the wordmark's k in the nav (on Brand, in the folio header) in 700 ms on the light curve; the paper starts to lift once the k has climbed above the headline, 250 ms into the flight at the earliest, and takes 520 ms; the name writes out from the k in 480 ms when the k lands. No amber. Under 3 s on a fast connection. It plays on a reload, on back or forward (a page the browser restores whole plays it again), from the site's own pages and with a link to a chapter. It does not play in a background tab, with reduced motion, forced colours or Save-Data, or without JavaScript, and it stores nothing in the browser. When the wordmark is out of view (a reload part way down), it gives way as if skipped. The legal page and the 404 have no opening. Any key, click, touch or wheel ends it within 200 ms and still does what it meant. If its script never runs, the page is released after 6 s. Its durations and its curve are used nowhere else.
- **Phone opening.** The top tiers wait for the fonts and dusk still for up to 660 ms. Boxes start after 50 ms, land in 160 ms and enter 10 ms apart. The square closes in 185 ms. The wipe takes 235 ms, the k flies in 380 ms and the wordmark follows in 225 ms. The paper begins to lift after the k clears the headline.
- **The light comes on.** The dusk take is the LCP. After `load`, the lit take (pixel-registered, same grain) is fetched and decoded; 300 ms later it crossfades in over 2400 ms on the light curve. No scale, no movement: the ship cannot ghost. On the band it happens once when an eighth of it is in view. When M0 exists and the connection allows (no Save-Data, effective type 4g), M0 plays once in its place, muted and inline, starting exactly on the dusk still on screen, and holds on its last frame, which is the lit state. Reduced motion: the lit take appears with a 200 ms opacity change.
- **Scroll entrances.** As an element approaches the viewport at reading speed, it rises 10 px and fades in over 1120 ms, once. Entries are staggered by 120 ms, with at most four per screen. At faster scroll speeds, incoming copy appears immediately. Content reached on load or through an anchor is visible on arrival. The full page is readable with JavaScript off.
- **Nav**: hides on scroll down (260 ms translate), returns as solid paper on scroll up (260 ms), links and button arrive in 480 ms.
- **Hover and press**: the primary button floods amber from its foot in 480 ms with ink text; press is 110 ms. The hero link's ink line draws over its amber thread in 480 ms. Nav links draw a 1 px ink underline in 480 ms. Footer links change underline colour in 260 ms.
- **Focus**: instant. 2 px ink outline, 3 px offset (4 px on fields), 2 px radius. Never amber.
- **Reduced motion**: opacity only, 200 ms, no translation; the light shown lit; the cloth as its still; nav transitions instant.
- **Hero foreground water.** On the first scroll, one swell travels through the near water for 4.12 s. Travel tapers to zero at the hull. The maximum stays at 20.5 px on desktop and 8 px on phones. Reduced motion, forced colours and Save-Data use the still.
- Never: parallax outside the hero foreground water, pinning, scroll-scrubbed timelines, smooth-scroll libraries (no Lenis), Ken Burns, marquees, cursor followers, counters, loaders or gates other than the opening, loops other than the cloth.

## Pictures

The full brief, with prompts, is `.shots/v2-direction/asset-prompts.md`. The contract:

- **One film, one grade, one evening.** "Chroma rises with light": neutral graphite shade, cream highlights capped under the paper (peak L at most 0.953), lifted blacks (floor L at least 0.16), warmth only where light falls, a slate second hue from a real object in every frame, member colours as weathered paint at chroma 0.095 or less, nothing amber or yellow. The grade is baked into the files; no CSS or SVG filters on the site. Checked with `.shots/v2-pictures/check-grade.mjs` (hero frames may run high-key, mean L up to 0.80, because their sky is reserved for type).
- **Picture edges.** The hero, quay, harbour footer and empty berth each use the same half-cosine falloff on their photographic edges, with lengths chosen against the ship, cranes and bollard. The empty berth blends over its upper 38% and lower 34%. K03 and K08 have a hard edge without a frame, radius or shadow. Picture highlights sit under the paper. Text on the hero sky and K11 water holds at least 4.5:1 contrast against the worst pixel.
- **Pairs.** K01, K02 and K04 come as pixel-registered dusk and lit takes from one master (relit, never regenerated), with a difference mask showing that only light changed.
- **Grain.** One shared monochrome grain plate (G1) over pictures only, inside their mask, at 6 % soft-light. Never on the paper.
- **Delivery and encoding.** Graded masters at the sizes in the pack; the build makes AVIF (quality about 55) with a JPEG fallback at 640, 960, 1280, 1920, 2560 and 3840 px wide, sets width and height, loads everything below the hero lazily, and preloads only the hero's dusk take with `fetchpriority="high"`, one per breakpoint.
- **Provenance.** `PROVENANCE.md` beside the files: tool, model, date, seed, full prompt, and the generator's commercial terms. No generated person may read as a member, the team or a customer.

| Slot | Picture | Until it arrives |
|---|---|---|
| Hero, desktop and phone | K01 and K02 pairs; M0 later | The proof's toned stand-in (open-water-02, mirrored, sky rebuilt) on the private preview only, carrying a `data-need="[NEED: K01 colour hero]"` attribute so the ship check fails |
| The problem | K03 | The toned door stand-in, same rule. Without a picture, no plate: the pains and the statement move to columns 1 to 7 |
| How it works band | K04 pair | The toned quay stand-in as a hard-edged plate inside the margins, same rule |
| The name | T1, T2, C1 (R1 and L1 as references) | The cloth renders with a procedural plain-weave normal map and the paper colour; the still fallback is a render of that |
| Who it is for | K08 | No plate: the text takes columns 1 to 7 and the section reads as text only |
| Apply into the footer | K11 | The footer lockup and legal link on paper |
| 404 | K12 | The 404 on paper, no picture |
| Share image | S1 | The wordmark on paper at 1200 by 630 |

Whether toned stand-ins may appear even on the private preview is the owner's call (see open points); if not, every slot shows its "no picture" layout until its file arrives.

## Accessibility

- One h1 per page, ordered headings (h2 per section, h3 for gains, portal, lanes, steps), landmarks (`header`, `main`, `footer`), skip link first. Lists are real lists; hung numerals are `aria-hidden` because the `ol` numbers them.
- Contrast (measured): ink 15.1:1, ink-2 8.5:1, mute 5.3:1 on paper (4.8:1 on the surface card); ink on amber 7.8:1; field underline 3.2:1. Text on the hero sky 5.0:1 at worst, in both takes, at 390, 1280 and 1440.
- Focus always visible (2 px ink). Tap targets at least 44 by 44 px (buttons, hero link, posts); form fields 48 px; nav links 40 px tall.
- Alt text: the hero's from the teaser, on the dusk take (always present); the lit take is `alt=""`. The band's on its dusk take. Plates describe only what they show. The cloth canvas is decorative; its posts and lines are text.
- Reduced motion, no JavaScript, no WebGL: complete pages (see Motion and the cloth).
- Reflow at 320 px: H1 at 40 px on four lines, the hero's actions stack full width, the nav keeps only the wordmark, nothing clips, no horizontal scroll. Checked in Chromium and WebKit.
- Forced colours: system colours, buttons gain a 1 px `ButtonText` border, the hero link a real underline, the lamp and lit posts `Highlight`, the lanes card a `CanvasText` border.
- `lang="en-GB"` on the page; `lang="de"` on Kontor, Kontore, Hausmarke.

## Performance budgets

| Measure | Budget |
|---|---|
| LCP (the hero's dusk still) | under 2.0 s desktop on cable, under 2.5 s on a mid-range phone on 4G |
| CLS | under 0.05 (metric-matched fallbacks, sized pictures) |
| INP | under 200 ms |
| First view | under 450 KB: inline CSS and HTML about 30 KB, fonts 61 KB, hero AVIF at most 220 KB desktop and 140 KB phone, JavaScript at most 10 KB |
| Lit take | loaded after `load`, same budget as the dusk take |
| M0 film | after `load` and idle, only with no Save-Data and effective type 4g; at most 2.5 MB desktop (2560 wide), 1.2 MB phone (1080 wide); H.264 MP4 plus AV1 or VP9 WebM |
| The cloth | OGL plus the cloth script at most 40 KB gzipped, loaded at 1.5 viewports; textures at most 600 KB (T1 albedo and normal at 1024 on phones, 2048 on desktop, KTX2 or WebP); 3 ms GPU per frame |
| Whole page without M0 | under 2.5 MB |
| Third-party requests | none |

## Never

Craft slips the critics found in the three proofs and in v1, and everything the owner ruled out:

- Giant, fitted or width-filling display type; any serif above 64 px except the hero H1 (84 px at most); any weight above 500; uppercase headings; tracked uppercase labels except the four Kontore names; an H1 within 4 px of an H2.
- Two primary buttons on one screen, or the same CTA as a nav button and a hero button at once (the duplicate "Apply for a founding seat" at y 13 and y 427 in harbour-light and merchant-house). The same link label twice on one screen.
- A button label that clips or a link that wraps under its underline at 320 px ("Apply for a founding sea", "How it works" breaking under its amber line); a squeezed wordmark.
- Visible grid rails, crosshairs, frames, divider lines between chapters, section numbers ("1 The problem", 01/02), eyebrows above headings and "Plate n" captions. Interior lines may distinguish timetable rows or show the active tab.
- Near-miss alignments: anything 1 to 16 px off a shared edge or baseline (the 4 px stern miss, the 1.6 px head and lead drift, the footer wordmark centred between two lines). Align exactly or move clearly away.
- Display type closer than 96 px to the edge at 1440 or 24 px at 390 (v1 had 2 to 10 px). Margins under 72 px from 1024 up (publisher's 48 px at 1280).
- Numerals a column away from their text (85 to 102 px in the proofs); numerals that pair with nothing; two numbering systems on one screen.
- Lists stretched to fill a picture's height (the 150 px pain pitch, ledger rows with 70 px of air); a statement stranded alone with nothing beside it; a line break that crosses a sentence ("money up front. Your / customers pay"); a stranded last word ("Stay" at 320, "scale." alone).
- A full-bleed picture ending on a hard edge inside a paper section (the How band's cut through the crane girder at y 2678); a melt over busy structure (crane cables hanging out of fog); a haze or smog band behind type (harbour's grey band at y 380 to 500, publisher's khaki smog under the buttons); linear fades that show a band; a caption sitting in a melt's tail.
- Crossfades between takes that are not pixel-registered, or that scale (the doubled mast at 1.5 s); Ken Burns; parallax; pinning; scroll-scrubbing; smooth-scroll hijacking; marquees; cursor followers; ticking counters; loaders or gates other than the opening (Motion); a hero picture held behind an opacity gate or the load event, the opening's paper excepted; content hidden until a scroll trigger fires so a jump lands on blank paper.
- Any loop but the cloth; the cloth in the hero or in a second section; a cloth that moves off screen; the cloth as a flag, banner or with the logo printed on it.
- Amber as text, hairline, rule, outline, focus ring, square marker or fill behind text; more than one resting amber per screen; amber, ochre, mustard or yellow inside pictures.
- A dark page, black-and-white or sepia pictures shipped as final, CSS or SVG filter grades, duotone stand-ins shown publicly, mixed grades, teal-and-orange, purple or cosmic skies, pictures lighter than the paper, flat painted colour swatches pretending to be paint, the most saturated thing on the page being a picture plate (harbour's oxide door at 10.8 % saturated pixels).
- Shadows (except the cloth's contact shadow), borders, keylines or rounded corners on pictures; cards with shadows. Brand's listed exceptions aside.
- Generated faces, people looking at the camera, handshakes, posed teams, anyone who could be read as a member, the team or a customer.
- Globes, world maps, network arcs, anchors, ship wheels, compasses, sailing ships, cogs, parchment, wax seals, certificates, gold, heritage engravings, medieval costume.
- Recognisable landmarks (Bryggen, Speicherstadt, Holstentor), carrier liveries, logos, IMO numbers or readable text in pictures.
- Invented numbers, counters, dates, members, logos, quotes, testimonials, captions that describe something the picture does not show, a mock portal with fake data, a `[NEED: ...]` filled with made-up content, a claim that the name is trademark-clear.
- Em or en dashes in visible copy, title-case buttons, straight apostrophes, filler words (platform, solution, seamless, unlock, ecosystem, journey).
- A CTA pointing to an anchor that does not exist; a form that pretends to send; a page without a footer; a footer without the colophon.
- Switzer files in a public repository; fonts from Fontshare's API or any new host.

## Build gates

The repository gets a project check, `scripts/check-design.mjs` (Playwright, already a dev dependency), run after the awwwards audit in QA, grown from the proof's `tools/measure.mjs`, `contrast.mjs` and `states.mjs`. It fails when:

- a viewport, scrolled down or up, shows more than one visible primary button;
- at 320 px a button label clips or a link wraps;
- a split head's last baselines, or a plate's top and foot locks, differ by more than 0.5 px at 1024, 1280 and 1440;
- the hero's stern is more than 1 px off the right text edge at 1024, 1280, 1440 or 1920;
- any text is closer than 96 px to the edge at 1440 or 24 px at 390, or the page scrolls sideways anywhere from 320 to 2560;
- any text measures under 4.5:1 against the worst pixel behind it;
- more than one amber element is visible at rest in a viewport;
- after a jump to any section, a revealable element in view is still hidden at 150 ms;
- reduced motion leaves anything translated, or no-JS leaves anything hidden.

## Decisions and open points

Decided here: the direction, the council's disagreements (table above), the palette, the fonts, the grid, the page, the cloth, the motion, the picture contract, the budgets, the never list.

Decided by the owner on 2026-12-03:

1. The hero lead split: approved. Its first sentence stays in the hero and the other two open the page under the picture (the overture). No word changes.
2. Stand-ins: approved for the private preview. The toned black-and-white stand-ins (`.shots/v2-direction/proof/tools/standins.mjs`) fill the K01, K02, K03 and K04 slots until the colour pictures arrive. Each slot that shows a stand-in carries a visible `[NEED: K0n colour picture]` marker, so the ship check fails while any stand-in remains. This overrides the "never recoloured" line in `src/assets/visuals/README.md` for stand-in use only. Slots with no stand-in (K08, K11, K12) use their "no picture" layout.
3. The repository is private (checked 2026-12-03: `voyfai/kontorship`, PRIVATE). Switzer stays, unmodified, with its licence file. If the repository is ever made public, swap Switzer for Hanken Grotesk first.
4. The film M0: not commissioned now. The site launches on the registered still pairs crossfaded once; M0 is a later upgrade.
5. The cloth's words (decided in the main session, owner may revise): the history label "Four Kontore of the Hanseatic League. Placed by compass, not to scale." and the post lines that are sourced in `copy.md` (London: the Steelyard; Bergen: Bryggen, closed 1754; Novgorod: the Peterhof, the first of the four). Bruges shows its name only until a sourced line exists (one was sourced on 2026-12-04: "No enclave: its merchants lodged with local innkeepers.", hanse.org and Wikipedia's Kontor article, in `copy.md`). The history label and post lines are ours, not the teaser's, so they are listed under `ours` in `site.ts` for the owner's approval.

Decided by the owner on 2026-12-04, after the first two QA passes:

6. The hero H1 is raised to 84 px at 1440 (44 at 390, 40 below 390), running over columns 1 to 10, so it owns the first screen (both critics: at 60 px it read too close to the 48 px H2s).
7. The film M0, which the designer delivered and wired: kept. It plays once after load on fast connections, muted and inline, and holds its last frame; reduced motion, forced colours, Save-Data and slow connections get the still pair. This replaces decision 4.
8. The cloth: before any rebuild, three cloth directions are proofed as rendered pages and shown to the owner (both critics: at rest it reads as a blank cream panel, scored 5/10).
9. The designer (the owner's Codex session) delivers picture files only, into `src/assets/pictures/` with new take numbers; Claude wires them in and makes every code change, so one writer stays on the code. Retakes asked for: `docs/visuals-retakes.md`. The softer paper-to-sky fades the designer made on 2026-12-04 (K04 band and footer) stand.

10. The cloth, round 2 (2026-12-04): the owner chose "Broadcloth, made real" with the lift graft (the cloth taken up from the paper by the four posts and held in a soft sag between them, a felted nap, a touched post drawing the whole cloth towards it). One more rendered proof round first, brief in `.shots/v2-cloth/round2-brief.md`; it goes into the site only when two of the three judges score it 8 or above and it passes a device test on a mid-range Android and an iPhone 12/13 class, which the owner will connect. The cloth's spec below changes only when the owner approves that proof.

11. Two grounds and three motion upgrades (2026-12-04, after studying maisa.ai's white and deep-green rhythm; proof `.shots/v2-night/strips-hard.png`, build screens `.shots/v2-night/build/`):
    - The second ground is the harbour's night, `--night: #1f2a36`, sampled from K11's water so the footer picture and the quay band melt straight into it. On night the ink tokens swap: `--night-ink #f3efe6` (12.68:1), `--night-ink-2 #d3cdc2` (10.0:1), `--night-mute #a7a197` (5.7:1; 5.1:1 on the night card `#28333f`), hairlines paper at 16 %. A `.night` block swaps them for everything inside it.
    - The quay picture carries the change to night for carrier terms. The portal opens on warm paper, followed by the four illustrated gains on navy. The name chapter places the story and cloth together on navy. The closing harbour picture carries the lettering on the water. At a plain change of ground, use half of `--s-sec` on each side so the chapter interval stays the same. Jumps land each heading at nav + 48 px.
    - The nav follows the ground: when it returns over a night block it turns night with paper type, its small button inverted (paper, night type; the amber hover keeps night type), in 260 ms.
    - Section headings rise line by line: on a scroll reveal each line rises from behind a mask, 1120 ms on the house ease, lines 120 ms apart; the heading keeps its height and its own markup comes back when the rise ends (no layout shift, every lock unchanged at rest). Jumps, anything in view at load, reduced motion and no JavaScript show the heading at once.
    - Lamps on the night blocks come on once: the lanes card's lamp waits unlit (22 %) and comes on over 2400 ms on the light's curve, 480 ms after its pair arrives. The cloth's selvedge follows in the cloth port. Reduced motion: lit at once.
    - Still not taken from maisa.ai, by the never list: sticky stacking headings (pinning), the logo ticker (a marquee), tilting 3D cards, looping card videos.

12. The cloth, round 3, approved by the owner and ported into the site (2026-12-04): `src/scripts/cloth.ts` and `name-cloth.ts` are the round-3 engine from `.shots/v2-cloth/a3-final/proof/src/` (judged 8.5 by the jury and 8 by the material specialist; captures in `.shots/v2-cloth/a3-final/captures/`). Where the cloth's numbers in "The one cloth moment" differ, round 3's win: the material is baked on the GPU (no texture files; `public/cloth/` is gone), the cloth is held in a soft sag (middle about 20 px above the paper, edges drawn in 10.5 to 11.8 px at 1440 and 7 to 8.5 px at 390), the posts take it up from the paper during the arrival (corners first, the middle last), the rest shadow comes from a steeper 66-degree light (a 3 to 6 % penumbra within 16 px), a post pull moves its point 8 px out and 7 px up with the name fixed, the cloth gathers towards the lit post in one broad swelling, a press makes one soft dent (mouse and pen only), and the draught gives way to the pointer for 2.5 s. Each post's hit area reaches 10 px past its button (padding taken back by a negative margin, so nothing overflows). The amber selvedge never thins below 3 device px and is beaded only where it is drawn at 2x scale or more; smaller, it is one continuous lamp line (a 2 px thread at 320 px broke into beads, which gate G7 caught). The still C1 is the round-3 render (`src/assets/cloth/c1-*-r3.webp`, `c1-r3.json`). The cloth now sits on the night ground (decision 11). Still owed: the two small fixes both judges asked for (the wake's light leaves a faint straight step for half a second; Bruges answers a pull more weakly than the other three), the selvedge coming on as a lamp, retargeting `scripts/cloth-still.mjs` to this engine, and the device test on a mid-range Android and an iPhone 12/13 class.

Still open from v1: where applications are sent, a phone field, the legal operator and the privacy text, and the `ours` lines in `site.ts`.

## The proof

`.shots/v2-direction/proof/index.html` (served over http so the fonts load: `node .shots/v2-direction/proof/tools/serve.mjs` from the repo root prints the address), with screens at 1440 by 900 and 390 by 844 beside it (`proof-1440x900-01.png` to `-06`, `proof-390x844-01.png` to `-07`, `-nav-returns`, and full-page sheets). It shows the nav, hero and overture, the problem, How it works with the four gains, the portal and lanes vignettes, the apply form and the footer. Pictures are the owner's black-and-white stills toned by `tools/standins.mjs` as stand-ins, in registered pairs; the How band is shown as the interim plate.

Measured on the proof (Chromium 159; WebKit pass clean):

- Stern on the right text edge: 1312.0 at 1440, 1172.8 at 1280, 951.7 at 1024. H1 cap top 180 at 1440 by 900.
- Problem: split head lock 0.0 px; plate top to first pain cap 0.0 px; plate foot to statement baseline 0.0 px (plate 482 by 512 at 1440).
- Numerals 24 px from their text, baselines equal. Left text edges at 1440: 128, 228, 830 (and 862 inside the card). Nearest text to an edge: 128 px at 1440, 24 px at 390.
- One primary button per viewport at every scroll position, down and up. No horizontal overflow at 320, 390, 1024, 1280, 1366, 1440 and 1920.
- Text on the hero sky at least 5.0:1 against the darkest pixel behind it, dusk and lit, at 390, 1280 and 1440.
- Anchor jump and link click to How it works: 0 hidden elements in view at 150 to 250 ms. Reduced motion: hero fully visible at 300 ms, no transforms. No JavaScript: 0 hidden elements. Forced colours at 390: readable.
- The light: six frames over 3.2 s (`work/light-sequence.png`), no doubling.

## Approved production direction, 2026-12-04

The owner selected the kinetic four-post family, the full-width scale statement before the offer, the letter in Joining and the nine-light hero. The letter returns to the harbour office at minute 48.

The film holds the Take 3 composition. Four bridge windows begin at 3.60 s, four deck lamps at 4.08 s and the masthead at 5.20 s. Their rises take 480, 1120 and 480 ms on the light ease. The six-second film ends on the registered lit still. The quay water and footer water carry the ground changes.

## Desktop decisions, 5 December 2026

The original homepage introduction stands. The owner selected the buying illustration that shows the booking, carrier terms and customer ledger before the first hover. On desktop a booking slip lifts, its tab follows it into the file and the separate ledger opens. Each state works with the keyboard. In the compact edition a visitor can select the file or a slip by touch.

The owner selected the printed cloth after trying London and Bruges on the real page. London opens at first paint. Its Steelyard entry and the other three accounts appear inside both the live wool and its still.

## Desktop decisions, 6 December 2026

The owner selected the Member gains treatment in preview 4734 and placed it immediately after One member portal. The portal remains on paper. Member gains and the full name chapter use harbour night, with the paper assurances section between them.

## Founder’s brand page, local proof of 6 December 2026

This is the record of the 6 December proof. Its cover gave way to the Collins case head on 8 December, and Proof B rebuilt the chapters on 9 December (see “Brand on the Collins case mechanism”): A17 now sits on the strip’s two records, the Logo chapter is a row of two cards and the member letter stays in Design reference (decision 7, owner, 2026-12-09). The construction and colour measurements below still hold.

On 6 December the opening spread put the two parties to one illustrative booking on facing copies. The carrier’s copy occupied the navy field. The forwarder’s customer ledger sat in the light of its own office. The booking reference was repeated on both, in the portal record and on the customer letter. On a narrow screen the ledger became the retained stub beneath the carrier copy. The masthead carried chapter links and a compact contents menu.

The booking moves only on request. The source and its receiving slot use the existing container drawing and projection. The travel and its printed trace use one shallow curve with level ends. At 1,120 ms a written receipt and a single point of lamplight mark arrival. A second press reverses the action. With reduced motion the same selection lands immediately. The settled page is deliberately still so both copies can be read. The wool is a printed specimen with four selectable histories. The two silent films replay parts of the booking sequence on request.

The original square is 1,600 × 1,600 SVG units. The k-only master bounds are x 392.12, y 264.04, width 816.72, height 1,072.96. The wordmark viewBox is 4,944 × 904. On the page the wordmark is drawn in a frame 28 units wider on the right and 16 units taller at the top (`src/data/wordmark.ts`): in the tight box, the p's bowl and the dot of the i always ended on a pixel edge and read as cut. The construction plates plot the actual outlines and leave the traced optical corrections intact. Proposed screen minima are a 16 px square and a 96 px wordmark. Proposed clearance is a quarter of the square’s side or half the wordmark’s height on every side, measured from the artwork. Both proposals await the owner’s approval. The page also prints the 28 px square, 124 px wordmark and 12 and 16 px optical cuts at their stated CSS sizes.

The implemented colours measure 15.10:1 for ink on paper, 12.68:1 for paper on harbour navy, and 6.57:1 for the amber signal on navy. The signal has an adjacent written status. Shared terms, the portal and the member letter use the same type and signatures as the live page. Their sample records contain only the reference and lane.

## Brand, for the people commissioning the work

The cover opens on the case head and the strip, whose first two pieces are the carrier’s navy record and the member’s record of the same booking, “Booking A17”. On phones both records share the strip’s first card, so the two signatures face each other in the first screen. The case then moves through the logo, the colours, the type, the marks, the booking, the name and the yearly meeting. The customer letter, the page’s one supporting example, stands beside the handling rules in Design reference (decision 7, owner, 2026-12-09), and the traced wordmark signs the shared terms at display size in the Type chapter. Logo construction, colour measurements, type specimens and motion studies sit in a native disclosure after the story, followed by the closing spread and the founding seats. The A17 interaction still moves only the committed booking.

## Brand decisions in use, 6 December 2026

The Brand cover opens on the case head and the strip (see “Brand on the Collins case mechanism”). The strip starts with the two copies of A17. Its caption introduces A17 as the booking number for the container in the examples. Both records say “Booking A17”, and the k-square sits in the navy one. The navy entry names the buyer. The pale entry names the firm that keeps the customer account. At 420 px and below, the record heading sits above the booking number in both columns. Below the strip, the chapter contents sit beside the Bergen paragraph.

The main chapters follow the logo, the colours and the type, then the marks, the booking and the name. From the logo to the marks each is built the same way: the heading and its lead on the chapter’s own ground, then the example as a row of cards or one panel, then its captions. The booking has no lead: its heading stands over one frame. The name is one split block. The full lowercase name signs the head of the carrier terms sheet, in paper on navy. The member letter shows the square k at 16 px beside the buying credit. The colour chapter pairs the buying desk’s receipt with the member’s paper ledger. The amber signal is the written receipt’s point, lit once the desk has counted the booking. Newsreader gives the lane pride of place on the terms sheet. Switzer carries the references, tabs and account fields in the portal, which opens on the corresponding invoice.

The logo chapter is a row of two cards (decision 7, owner, 2026-12-09: the member letter stays in Design reference). The first puts the original loose k beside its exact cut in the square, at the same scale in one ink, with the arrow drawn between them. A booking line beneath them carries the mark at 16 px. The second sets the lowercase outline inside a sentence spoken by a member, on navy, at the height of the surrounding Switzer letters. A link under the row, “See the mark on a member’s letter”, leads down to the member’s letter, the page’s one supporting example, which stands beside the handling rules in Design reference; it reopens Design reference if the reader has folded it, and the letter’s own link goes back up to the logo. Design reference starts expanded.

The colour chapter opens on the home page’s lamp film in a rounded window that opens as the reader scrolls. It plays once and holds the lit harbour. The lamps are where the chapter’s amber comes from. The owner chose the K11 harbour still for this window on 9 December 2026 and came back to the film the next day, after seeing the still: “i liked more the old version with animations” (decision 8). Below it stand two cards: the buying desk’s receipt for A17 on navy and the forwarder’s customer ledger on warm paper. A hollow point accompanies submission. An amber point and “Booking received” identify the container counted in pooled volume. The ledger keeps the customer account with the member. A link from the receipt leads straight to the booking, which sits between the marks and the name chapter. The type chapter holds one panel: the carrier terms sheet, where the desk identifies itself with the paper wordmark on navy, and the member portal on its invoice tab. It repeats the same lane in the large Newsreader heading and the compact Switzer invoice rows. The booking slip and invoice use the same booking number, which lets accounts match the bill to the container.

On Brand, the Marks chapter follows Type, on navy, as two cards in one row. The first holds the enlarged alliance drawing beside the independent forwarder’s mark. The four labels around the alliance drawing follow the pins on the wool. The independent forwarder has one of the same cut corners, redrawn to fill the space. The second card, the Booked volume extract, and the corresponding member portal tab use the same record. Both marks print at 16 px in the same ink beside the lines for the alliance and the member. The separate booking illustration carries their 12 px cuts beneath the container and the pool.

The name chapter is one split block on harbour navy. “Why Kontorship?”, the partnership paragraph and the “Read the full story” pill stand on the left, the printed wool on the right. Four city segments under the copy choose the wool’s city, and the wool moves on by itself once, a city every 8 s, with Pause, until the reader chooses (decision 9, approved by the owner on 2026-12-09: “yes keep the tour with Pause”). The Hanseatic history and its source open in the story sheet. Production measurements, handling examples and the two motion studies remain together in Design reference. The proposed clear spaces and minimum artwork sizes still need owner approval.

Stacked titles and their first paragraphs take their spacing from the k-square construction caption. The owner’s 2× reference has 24 clear pixels below the tail of its q, equivalent to 12 CSS pixels of paper. Brand applies that visible gap to captions, chapter introductions when stacked, document headings and Design reference. Descending letters get their depth before the gap begins. Side-by-side chapter introductions retain the shared baseline.

The introduction under the Brand headline presents the forwarder and the buying alliance. The Bergen paragraph follows the strip and traces the grain and dried cod traded at Bergen’s medieval wharf into the two parts of the name. The cover has 28 to 40 px below its desktop headline. The introduction is regular Newsreader Deck at 20 to 26 px with 1.42 line height, up to 40 em wide, from column 5. The Bergen paragraph sits in columns 5 to 11 at the story size, 64 to 96 px below the strip, beside the chapter contents in columns 1 to 4. On phones the introduction sits 24 px below the headline at 20 to 24 px, and the Bergen paragraph follows the strip’s card 48 px below it.

Each Brand chapter lines its heading and lead up with the outside edges of the example beneath them. On desktop the heading starts on column 1, over the first card, the reel, the terms sheet, the post card or the booking frame. The lead starts on the second example’s edge, column 7, over the second Logo card, the ledger, the portal and the volume card. Each caption starts on its own card’s edge. Separate cards and sheets stand one grid gutter apart. The cover records and the Design reference colour sheets still meet at the centre fold, where their right-hand text begins, and the motion chapter repeats this inside its navy border. The name block puts its copy on column 1 and the wool on column 6 (column 7 from 761 to 1023 px). The meeting block’s heading, lead and caption start on the photograph’s left edge. At 760 px and below, chapter titles, introductions, stacked cards and their captions use one left margin. There the Logo row scrolls sideways with each card resting on that margin, and below 421 px the booking runs from edge to edge.

The closing spread sits between Design reference and the harbour. “A name beside yours.” sits in the left column. A short passage in the opening’s Newsreader Deck explains why the forwarder’s name leads on a booking and the smaller Kontorship mark identifies the alliance. The founding-seat invitation sits directly below the passage in its column. Its button opens the Kontorship website (owner, 2026-12-08). On phones the heading, passage and invitation share the same left margin. The mast’s “Founding seats” link goes straight there even when Design reference is open.

The yearly meeting follows the wool, on paper, as one block centred in columns 3 to 10. Its heading, lead and caption start on the photograph’s left edge. The concept photograph stays in its native 3:2 aperture at up to 768 CSS px, with the card corners. The original wordmark occupies 60% of the lectern inset. A centred 22 mm k-square on the assumed A5 landscape programme follows its photographed plane. Both marks are composited into the photograph as matte ivory ink with the surface grain and focus. Printed matter closes Design reference. The card fronts and the A4 specimens keep their drawn angles and live artwork. One point of amber marks the founding invitation.

Brand reads one chapter at a time. The cover presents both parties to A17 on arrival and rises with the opening’s paper when the reader lands on it; landed further down, it stands in place. From the logo to the meeting, the chapters move as the live page’s did (owner, 2026-12-10: “i liked more the old version with animations”, asked which: the live page’s chapter movements in place of the card tip-up). Each heading rises 10 px on the house ease as the reader reaches it, its lead one stagger behind; then the examples settle 10 px in reading order, the second of a side-by-side pair one stagger later on desktop, and each caption comes in as it is reached, so it has time to be read. Panels, frames and the page’s grounds never move (see “Brand on the Collins case mechanism”). The layout and the mast stay in place, and the booking moves only when requested.

Four smaller movements stay in the chapters, each once. The arrow between the loose initial and the k-square draws left to right as the first logo card settles. The receipt’s amber point gains its full colour once the receipt stands. The four trading-post impressions move four pixels into register over 480 ms. The conference frame opens from a 16% inset at the top over 1,120 ms, its corners rounded all the way. Design reference and the founding seats keep their own movements until they are rebuilt: the printed cards slide by less than 10 px, the flyer and agreement settle in the order they are read, and the headings and specimens rise 10 px on the house ease. Nothing is drawn finished and then hidden to move in: every movement starts while its piece is still below the screen. Once settled, the chapters hold. The complete state appears immediately on direct links, chapter links, fast scrolls, keyboard focus, with reduced motion and forced colours, and without JavaScript. `scripts/check-brand-arrival.mjs` checks this after a jump to every chapter, CSS transitions included, and checks the Colours reel’s lit still at rest.

On desktop, the Brand masthead takes the travelling k in 600 ms and writes the name in 400 ms. It follows the shared stack and paper timing.

## Brand on the Collins case mechanism, 8 December 2026

Brand works like a case page on wearecollins.com. The owner lifted the contract’s rules for this page only, where that mechanism breaks them. The home page and the other pages keep them. The values below are in `src/styles/brand-case.css`.

- Case head. The page label “Brand” sits in columns 1 to 4. The headline, 46 to 80 px, and one introduction start at column 5. In windows 640 px tall or less the headline is capped at 9.2 % of the window height, so the booking stays on the first screen.
- Strip. One row of equal-height pieces runs off the right edge: the two copies of A17 first, then the photographs, then “Explore the gallery”. Its height fills the rest of the first screen, from 240 to 547 px, and the records keep 540 px of width. A mouse drags it and lets it settle on a piece. Touch and trackpads scroll it natively. The left and right arrow keys step between pieces. Each photograph opens the gallery at itself. On phones the strip becomes one card holding both records, the quay and the gallery button.
- Gallery. A native modal sheet rises from the foot while the page behind steps back. It has its own address (`?view=gallery&item=N`), so Back closes it, a reload keeps it, and a link opens it once the opening ends. A picture in the sheet opens at full size.
- Story. The chapter contents sit beside the Bergen paragraph. On desktop the paragraph fills with ink as it is read, from grey to ink while it travels from 80 % to 20 % of the screen, and scrolling back takes the ink away. With reduced motion, forced colours or no scroll timelines it is in full ink.
- Mast. It steps aside while the reader moves down and returns on any upward scroll. It stays during the opening, while focus is inside it, while the phone contents menu is open, straight after a chapter link and with reduced motion. Above 1100 px, when large text no longer fits the chapter links beside the name, it takes the contents menu.
- Entrance. The cover rises 112 px as the opening’s paper lifts. A reader who lands below it, by a chapter link from outside or a reload further down, or who leaves it in the first two seconds, finds it standing in place (`body[data-cover-rest]`, `src/scripts/brand-arrival.ts`), so none of it slides in under the mast.
- Grounds. Each chapter keeps its own painted ground. The page’s own background never eases between paper and navy (owner, 2026-12-08: the page-wide fade blinked).
- Logo row. The Logo chapter is a row of two cards: the loose k beside its cut in the square with the 16 px booking stamp, and the navy line “We buy ocean freight with kontorship.” (decision 7, owner, 2026-12-09: “ok no then”; the member letter stays in Design reference, and the link under the row leads to it). Above 760 px the cards span 6 columns each (582 px at 1440, 430 at 1024, 334 at 761), the heading sits over card 1 and the lead on column 7 over card 2, and nothing scrolls. On phones one card rests on the 24 px margin with the other showing 24 px; start snap brings card 1 to that margin, and card 2 comes to rest with its right edge on the right margin. The taller card sets the row’s height and the two captions start on one line. Type inside the cards follows the card’s width: the navy line is .084 of it, 20 to 40 px, always two lines. A row that scrolls is a keyboard stop, scrolled by the arrow keys; nothing drags it. The heading rises and the lead follows; the two cards settle 10 px from part ink, card 2 one stagger (120 ms) behind card 1 on desktop and with it on phones, each caption inside its card’s figure, so no caption shows under an empty card; and the arrow between the two ks draws (`draw-impression`, 480 ms, a stagger into card 1’s settle), as on the live page (owner, 2026-12-10). The card tip-up is retired. A direct link, a chapter link, a fast scroll, keyboard focus (on a phone, focus on the sideways row finishes both cards), reduced motion, forced colours and no JavaScript show them finished. The cards do not open anything, so they have no hover, tilt or press.
- Colours reel and row. Under the heading and lead (the lead on column 7), a 12-column window holds the home page’s six-second lamp film at its own 2560:1138 (1,184 × 526 at 1440, 879 × 391 at 1024), 9:16 with the phone cut on phones (342 × 608 at 390, 272 × 484 at 320), radius 16, filled with the navy surface until the picture paints. As the reader scrolls, from the reel’s top at 90 % of the screen to the screen’s top, the window opens from inset(0 10% 15%) to its full frame, drifts down 10 % of the screen and the picture grows from 90 % about its top centre, on the ease-out curve; the scroll position alone decides the frame. The picture reaches 2 px above the window’s top, so no seam of the fill shows against the sky as it grows. The film plays once, muted and inline, when half the window is in view after the opening has lifted, and holds its lit last frame; it has no Pause, like the home film. Where the film gives way to the lit still, no region of the window changes by more than 2/255 (measured 10 December 2026: 1.6 at 1440 and 1.5 at 390 in sRGB, 1.7 and 1.6 in Display P3). Reduced motion, forced colours, Save-Data and connections slower than 4g show the window open at rest with the lit still, decided before the first paint so nothing moves, and the still has no fade there (with reduced motion and forced colours it is fetched at once; Save-Data and slow connections fetch it a screen ahead); without JavaScript the lit still is shown and the window still opens with the scroll. Decision 8: the owner chose the K11 harbour still on 9 December 2026 (“yes use the K11 still”) and reversed it on 10 December 2026, after seeing it: “i liked more the old version with animations”. This is the reel as first built in Proof B; K11 stays in the cover strip and the gallery. Then, 40 px below (plus the drift’s room while it moves), two 6-column cards one gutter apart: the buying desk’s receipt and the customer ledger on paper, one height, their print heads on one line and “Your forwarding company” on the baseline of “Booking A17”. Under the name the ledger carries one ruled line, “Customer account” and “Held by your company”, level with the receipt’s first history rule and on its text baseline, so the paper card is not left half bare. They settle in reading order, the receipt then the ledger one stagger behind on desktop, each caption 5 px as it is reached under its card, and the receipt’s amber point lights 480 ms into the receipt’s settle, once it stands, over 480 ms (owner, 2026-12-10: the live page’s movements in place of the tip-up). Phones stack them, each card followed by its own caption, 32 px from a caption to the next card (see Chapter joins and captions). No card row is a scroll anchor (Chrome put a reload near the Logo and Colours join back at the wrong place by anchoring on a Logo caption).
- Type panel. The heading and lead stand on the chapter’s paper. Below them, 64 px down (32 on phones), one rounded `--surface` panel holds the carrier terms sheet and the member portal on its invoice tab, 6 columns each, with their two captions under them on desktop; on phones each document is followed by its own caption. The panel reaches half the page margin past the wrap on each side (64 px at 1440, 36 at 1024, 12 on phones), so the documents keep their six columns and every text edge stays on the grid: the title and the first caption on the terms sheet’s edge, the lead and the second caption on the portal’s, the fold at column 7. That bleed waits on the owner’s yes: it makes the panel’s outer edge the one object edge off the wrap (64 / 1376 against 128 / 1312 at 1440, 12 against 24 on phones). If refused, `.case-panel { margin-inline: 0 }` puts it on the wrap, and the documents then need zero side padding or a five-column layout. Inside it, 56 px above and below (28 on phones). The documents are paper with the card radius, and the portal’s field border is transparent (it keeps its pixel so the invoice wraps as before) and returns in forced colours. The chapter keeps its own 112 px of paper (56 on phones), so the heading is one chapter interval below the Colours chapter, and the panel, the chapter’s lowest content, is one interval above the Marks heading. This takes `--surface` past its single use in the tokens, as other Brand objects already do. The panel never moves; the heading rises, the lead follows, and on the panel the terms sheet and then the portal (one stagger behind on desktop) settle, each caption as it is reached, as on the live page (owner, 2026-12-10).
- Marks row. Two 6-column cards in one row and one height: the four posts with their cities beside the single member post, on the night surface, and the Booked volume extract on paper, which keeps its 1 px night-field edge so its navy head does not run into the ground. The two captions share a first baseline 42 px below the cards (the source link’s box starts 20 px down, the volume caption 24), and the source link sits under the post card on phones. There the post card’s side padding is 4 px, the most that keeps “Novgorod” 8 px from the divider at 320, so “Bergen” starts 5 px left of the volume card’s title and rows. The heading rises and the lead follows; the trading-post settle steps the four contours 4 px into register over 480 ms, once; and the volume card settles one stagger behind on desktop, as on the live page (owner, 2026-12-10). All show finished on a direct link, a fast scroll and with reduced motion.
- Booking frame. The heading stands on the chapter’s navy, and 64 px below it (32 on phones) the booking proof, unchanged, sits in one rounded night-surface frame across the 12 columns, 20 px of mount round it (10 px from 421 to 1023 px, where the member copy needs the width), with no border. A link to the booking lands one mount lower, so the frame clears the mast. “Booking A17” never breaks: in the ledger’s narrow head (761 to about 900 px) the line breaks before the number instead, and the slip keeps the photograph’s margin above it. On desktop the control, receipt and lane caption sit on the mount under both copies; in the phone stack they keep the carrier’s navy between the carrier copy and the ledger. Below 421 px the frame dissolves and the proof runs edge to edge as before. The frame never moves. The heading rises, and inside the frame the carrier half settles and the member half one stagger behind on desktop, the two beats the live page had (owner, 2026-12-10, undoing the 9 December ruling that removed them). The container moves only when “Pool this booking” is pressed, and the ledger never moves once it has settled. From the back link to the Name heading is one full interval, 224 px (112 on phones), since both chapters are navy.
- Name split and story sheet. Collins’ split stories block on our grid: “Why Kontorship?”, the partnership paragraph and a fully round “Read the full story” pill in columns 1 to 5, the printed wool in 6 to 12 (six and six from 761 to 1023 px, where the copy outgrew the wool and left the segments under bare navy; this departs from the 5 / 7 ruling and waits on the owner), the heading’s cap on the stage’s top edge as on the home page. The heading rises, the paragraph follows and the wool settles one stagger behind on desktop, as on the live page (owner, 2026-12-10); the pill and the segments stand still. At the foot of the copy column, level with the wool’s foot and with the names on the caption’s last baseline, four 44 px segments for London, Bruges, Bergen and Novgorod, each a 5 px bar over its name in the 12 px Kontore style, then Pause with its label on the names’ baseline; where Pause does not fit the row (761 px, 320 px) it stands above it, right-aligned, so the names keep the foot. The segments’ group is named “Hanseatic League”, the wool’s legend. They drive the wool through its own radios, so the cloth code is unchanged and each city prints at full ink. Brand exception (decision 9, approved by the owner on 2026-12-09): one pass of 8 s per city, London to Novgorod, a linear fill, starting once the opening has lifted and half the stage is in view, standing still while the stage is off screen, the tab hidden, the contents menu or a sheet open, or the pointer moving or keyboard focus inside the block (except on the toggle), and resuming where it stopped. Any choice of a city, by segment, post, arrow key or phone tap, stops it for good; Play and Replay start it again. It ends on Novgorod with every bar full and Replay. Reduced motion and forced colours choose by hand, with no toggle. On phones the copy, segments and wool stack on one margin, and a tap on the wool goes back from its left third and on from its right two thirds, while a tap on a post is that post. The pill opens the story sheet at `?story=name`: a bottom sheet as tall as the history and its source and at least half the screen, with the sheet’s corners, named by the chapter heading, with the gallery’s address, Back and landing rules (Back before the reader’s first click or key leaves Brand with the sheet, as the gallery’s landing does). Without JavaScript the segments stay hidden and the pill and close button open and close the sheet as HTML invoker commands.
- Meeting. Collins’ related block on our grid: one block centred in columns 3 to 10, “The yearly meeting” and its lead over the conference photograph, 64 px from the lead to the photograph (32 on phones), the caption 14 px under it. The photograph keeps its native 3:2 and stops at 768 px, its 2x: from about 1,416 px it sits 7.3 px inside the column 3 and 10 edges (they span 783 at 1440); at 1280 and below it is exactly those columns (704 at 1280, 580 at 1024); phones take the 24 px margins. The block is centred but its text is not: the heading, lead and caption start on the photograph’s left edge (owner rule on edges; centred text is the one-rule alternative). The photograph has the 16 px card corners. The heading leads the chapter, trimmed to its cap, 112 px below the Name chapter’s navy (56 on phones), so the wool’s foot to the heading is one chapter interval, 224 (112 on phones), as it was to the photograph before. The heading rises with its lead one stagger behind, as on the live page (owner, 2026-12-10), and the caption comes in after the photograph; the conference aperture stays as it was, once: the frame opens from a 16 % inset at the top over 1,120 ms, 120 ms after the photograph arrives, its inset rounded with the card corners all the way. It is open at once on direct and chapter links, fast scrolls, keyboard focus, with reduced motion, forced colours (which draw its edge) and without JavaScript. The meeting is not a mast chapter: Name stays current through it.
- Chapter joins and captions (QA owner-rule pass, 9 December 2026). Every join between Brand's chapters is one `--s-sec`, 224 px (112 on phones), from the lowest content of one chapter (a letter at its baseline, a photograph, card, panel or drawn rule) to the next chapter's heading cap, or to the Design reference fold's top rule, its first content; where the ground changes each side holds half, 112 and 112 (56 and 56). Each chapter keeps `--s-section-half` above and below, and its content box ends on its lowest baseline: a closing 44 px link gives back the 17 px of touch box under its letters, the last captions trim their line below the baseline, and the Name block gives back its wool caption's (`src/styles/brand-case.css` section 11). The cover to Logo, Marks to Booking, Booking to Name, the meeting to Design reference and Design reference to Founding seats had half, and the Logo, Colours and Name edges stood 129, 129 and 117 over 112 (the owner's rule on same-ground joins replaced the earlier 112 px Booking-to-Name join). On phones each Type and Colours caption follows its own example, in the page and in the accessibility tree: terms sheet, its caption, invoice, its caption; receipt, its caption, ledger, its caption, with the block interval (32) from a caption to the next example. Each document and card is a figure with its own caption; above 760 px the two captions still share one row under the examples, unchanged: the Colours captions on one first baseline, the Type captions on one cap line (Newsreader Deck over Switzer puts their baselines 1.1 to 1.7 px apart; aligning the baselines instead waits on the owner). The amber caption sits under the ledger though it explains the receipt's lamp, and the navy caption ends on the ledger: which card each note belongs to is a copy question for the owner. `scripts/check-brand-spacing.mjs` measures every join, each caption against its own example (0 px) and the 32 px to the next, and the desktop caption lines.
- Proof B exceptions (9 December 2026). Proof B lifts four more of the contract’s rules, for Brand only. The owner answered decisions 7 to 10 on 9 December 2026: two Logo cards with the letter in Design reference (7), the K11 still in the Colours window (8), the Name tour with Pause (9) and Brand’s 16 px corners (10). On 10 December 2026 the owner reversed decision 8 and brought the film reel back (“i liked more the old version with animations”), and, asked which animations, chose the live page’s chapter movements in place of the card tip-up. That withdrew the tip-up exception: Brand’s chapters are back on the contract’s scroll entrances (Motion, “Scroll entrances”: a 10 px rise over 1,120 ms, once, 120 ms apart), as the live page had them. Each starts as its piece comes within 8 % of a screen below the fold (`src/scripts/brand-arrival.ts`), and the trading-post settle shares that line, so nothing is in view before it moves: on the live page’s 12 px line a reading-speed scroll drew 6 of its 23 beats and the trading posts finished for one frame and then put them back to move in (Chromium at 1440, 10 December 2026), as the card rows did on the 9 December ruling’s −8 % line. The conference aperture keeps the 12 px line, armed closed below the screen.
  - The reel (Motion, “Never: scroll-scrubbed timelines”). The Colours window’s opening, drift and growth follow the scroll position, and the lamp film plays in it once. The owner chose the K11 still in its place on 9 December 2026 and asked for the reel back on 10 December 2026: “i liked more the old version with animations” (decision 8). With the Bergen paragraph’s ink fill (see “Story”) it is one of Brand’s two scroll timelines.
  - A second surface on paper (Palette: `--surface` is “one object surface: the lanes card”). The Type panel is a `--surface` object on Brand’s paper, beside the initial plate and the letter’s desk. On navy, the post card and the pill take the night surface.
  - The Name auto-advance (Motion, “Never”: “loops other than the cloth”; and “One ladder”, for its 8 s per city). One 8 s pass per city with Pause, ending on Novgorod with Replay. Approved by the owner on 9 December 2026 (decision 9: “yes keep the tour with Pause”).
  - Round pills (Palette: 3 px on buttons; Motion: “One ease” and “One ladder”, for its 0.8 s growth on the expo ease and 0.15 s colour change). “Read the full story” is a 45 px pill, fully round (`--r-pill: 999px`). On hover and keyboard focus it grows to 1.04 over 0.8 s on the expo ease while its colours invert in 0.15 s, and it presses to 0.98. With reduced motion only its colours change.
- Brand-only exceptions: rounded corners of 16 px on cards, panels, frames and pictures (the reel window and the conference photograph among them), 24 px on the sheets and 28 px on the phone card, fully round pills, and a soft shadow under a strip photograph beneath the pointer and under the phone card. The owner kept these corners on 9 December 2026 (decision 10); the home page’s pictures stay square, and the square preview is retired.


## Clear Horizon edition, 10 December 2026

The Clear Horizon edition uses clear northern light, pale sky fades and modern mainline vessels.

- **Palette recalibration (`tokens.css`):**
  - `--paper`: `#FAF9F5` (Crisp Daylight Chalk, replacing `#F3EFE6`)
  - `--surface`: `#F1EFE9` (Clean Architectural Stone, replacing `#EBE5DA`)
  - `--ink`: `#14181F` (`16.89:1` on paper, `15.48:1` on surface)
  - `--ink-2`: `#3A414C` (`9.77:1`), `--mute`: `#5B626E` (`5.83:1`), `--field`: `#7C828D` (`3.67:1`)
  - `--night`: `#0F2238` (Deep Maritime Ultramarine-Navy; `--night-ink` `#FAF9F5` at `15.26:1`, `--night-surface` `#182D47`)
  - `--amber`: `#EC9F18` (Solar Signal Gold; `8.08:1` with ink, `7.30:1` on navy)
- **Photography and registered light transition.** K01 Take 12 and K02 Take 11 carry the hero. The full-frame M0 v11 film ends on the matching sunlit still. K04 desktop Take 10 and phone Take 9 show the quay. K11 desktop Take 9 and phone Take 8 close both pages. K03 Take 4, K08 Take 5, K12 Take 7, N2 Take 5 and the Take 11 conference plate complete the photographic set.
- **Brand booking.** The booking illustration and both motion clips use the homepage’s blue steel, with oxide-red containers in the pooled stack.
- **Copy (`site.ts`):** Section 2 renamed from "The problem" to "The challenge", using "challenges" rather than "problems". Brand colour narrative updated to deep-ocean navy, crisp daylight paper and signal gold.
