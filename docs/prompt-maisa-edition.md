# Kontorship, the maisa edition: build prompt

For a new agent session (Claude Code or Codex) opened in `/Users/eliemajorel/voyfai-work/kontorship`. Paste everything below the line, or say: "Read docs/prompt-maisa-edition.md and carry it out." Written 2026-12-05.

---

You are the art director, motion designer and design engineer for a second edition of kontorship.com. The current site (v2, "One evening in the harbour") stays exactly as it is. You build a sibling edition. It keeps everything that is true about Kontorship: its words, facts, brand, pictures and standards. Its structure, rhythm and motion move much closer to maisa.ai: two-colour chapters, drawings that carry the argument, hovers that make room before they explain, chapter titles that stack as you read, and a footer that rises from beneath. The owner will put the two editions side by side and choose one.

The bar has four parts:

- Within ten seconds, a visitor who knows maisa.ai feels the same level of craft.
- They never mistake one site for the other.
- They can say what members pool and who keeps the customer.
- On a sceptical freight forwarder's terms (clarity, speed, keyboard, touch, honesty), Kontorship wins.

## 0. Make the edition's own folder (first, once)

Another session is still changing the v2 site in this repository. Never write to it. Work in a copy:

1. **Wait for quiet.** In the original repo, run `find src public docs DESIGN.md -mmin -5`. If anything changed in the last five minutes, wait until nothing has, so you copy a consistent snapshot. Record the time.
2. **Copy the repo:**
   ```sh
   rsync -a --exclude node_modules --exclude dist --exclude .astro --exclude .shots --exclude .playwright-mcp --exclude .git --exclude 'Kontorship_Asset_Pack/mood_images_DO_NOT_PUBLISH' /Users/eliemajorel/voyfai-work/kontorship/ /Users/eliemajorel/voyfai-work/kontorship-maisa/
   ```
3. **Install and snapshot.** In the copy, run `npm ci`, then `git init -q && git add -A && git commit -qm "Baseline: v2 snapshot"`. This history is local only: never add a remote and never push. The font licence forbids Switzer in a public repository.
4. **Mark the copy as the edition.**
   - Rename the copy's `DESIGN.md` to `DESIGN-v2.md`, which stays as reference. The contract you write in phase 1 becomes `DESIGN.md`.
   - Add this line at the top of the copy's `AGENTS.md`: "This folder is the maisa edition of kontorship.com. DESIGN.md here is version 3 (maisa edition); DESIGN-v2.md is the v2 reference."
5. **Serve and test on the edition's own port.**
   - Serve the edition with `node .claude/skills/awwwards/scripts/serve.mjs dist --port 4700`.
   - The v2 site stays at http://127.0.0.1:4400/ for comparison.
   - `scripts/check-design.mjs` defaults to port 4400, which is the v2 site. Always pass the edition's URL: `node scripts/check-design.mjs http://127.0.0.1:4700/`.
6. **Leave the v2 study where it is.** The v2 study material stays in the original repo. Read it there, read only: `.shots/ref-maisa/` and `.shots/ref-maisa/dec05/`.

From here on, work only inside `kontorship-maisa`.

## 1. Read first, in this order

1. `AGENTS.md`: sources, clearances, boundaries, who owns what. All of it still binds, except the v2 design rules this prompt sets aside in section 5.
2. `docs/maisa-design-study.md`: the measured study of maisa.ai (sizes, colours, timings, interactions). It is your starting evidence.
3. `docs/creative-goal.md`: the three questions the homepage must answer and the release floor. `docs/creative-masterplan.md`, sections 2 and 6: what maisa teaches, and the four-post mark family.
4. `DESIGN-v2.md`: the palette, type, motion ladder, picture contract, accessibility, budgets and never list you start from.
5. `src/data/site.ts`, the only source of words. `copy.md` gives the source of each historical claim.
6. What you inherit:
   - `src/assets/marks/four-posts.ts` (the marks)
   - `src/components/BuyingPool.astro` (the buying desk)
   - `src/components/Portal.astro` (the portal)
   - `src/scripts/cloth.ts` (the cloth)
   - `src/layouts/Base.astro` (reveals, line-rising headings, jump handling)
   - `src/components/Nav.astro` (the nav that follows the ground)

## 2. What "closer to maisa.ai" means

These are the eleven traits to take. They were measured on 5 December 2026 at 1440 × 900; re-measure them, because the site changes.

1. **Two grounds, cut hard.** A light ground for the introduction and a deep ground that carries whole explanatory chapters, with a hard cut between them. Inside the deep chapter, the title rail sits one tone away from the body (`#14302a` against `#122b25` at maisa), so the title reads as its own surface.
2. **Sticky, stacking chapter rails.**
   - Each sub-chapter has an 80 px title rail. It sticks and stacks below the one before: rails at y 80 and y 160 while the second drawing is in view. The earlier argument stays in sight.
   - Inside a 1358 px panel the margins are 40 px.
3. **The drawing argues.** A drawing takes about two thirds of the width (870 of 1358 px), with a quiet column beside it. Fine rules hold the diagram. The accent sits only on the part being discussed.
4. **The explanation appears where the eye already is.** Enter a part of the drawing and a short explanation appears at that spot. Leave it and the drawing is clean again.
5. **Hovers make room first, then explain.**
   - An industry panel grows from 239 to 717 px while its neighbours give up width.
   - About 90 % of the width change lands by 290 ms.
   - The content fades in only afterwards, from about 540 ms to 790 ms.
6. **Hover previews, click selects.** In the walkthrough, clicking a step opens its text (29 to 138 px tall) and closes the previous step's. The previous step's film pauses and the new one starts.
7. **One photograph stays still while a slider moves.** Arrow keys move through the phases; the setting holds.
8. **A small glyph cluster beside every chapter title.** One cut shape, repeated in different arrangements.
9. **Two-tone paragraphs.** The opening phrase is in full colour, the rest a step quieter.
10. **The opening.**
    - A two-line proposition on the left and a plain explanation on the right.
    - Cinematic footage below the copy.
    - One short link above the headline.
11. **Pace.** Dense drawings are followed by one full-bleed photograph. The footer slides up from beneath the last section.

Do not take any of these:

- maisa's code, Framer, Rive, fonts, green, illustrations, photographs, copy or layouts traced to the pixel;
- its logo ticker, tilting card fan, big percentages or testimonials. Kontorship has no logos or quotes to put in them, and inventing them is forbidden.

Learn the proportions, timing and order, then draw your own.

## 3. Where Kontorship must beat maisa (measured, not claimed)

- **Every pointer behaviour has a keyboard and a first-touch equivalent.** In the study, maisa's radial drawing had no keyboard stop, and a tap did not bring up its text.
- **Reduced motion and the no-JavaScript and no-WebGL paths are complete pages,** with every state reachable.
- **Weight.** The whole page, film included, stays at or under 3 MB; maisa measured 7.64 to 9.08 MB.
  - LCP is under 2.0 s on a desktop on cable and under 2.5 s on a mid-range phone on 4G.
  - CLS stays under 0.05 and INP under 200 ms.
- **Panel text is readable by 600 ms;** maisa measured 790 ms.
- **Transitions are carried by pictures** wherever a picture meets a change of ground (the quay water into night, the harbour into the footer), as v2 already does. Use plain hard cuts everywhere else, never a grey fade.
- **Every claim on the page has a source.** Nothing is decoration without a meaning.

## 4. What stays Kontorship (fixed)

- **Words.**
  - Only from `src/data/site.ts`, and every sentence appears once on the page.
  - New labels (rail titles, panel names, control and aria labels) are short and built from words already on the page. List them in your report for the owner's approval.
  - Any fact you lack is a visible `[NEED: ...]`, never made up.
  - No prices, percentages, rates, product names or the parent company's name.
  - No invented members, logos, quotes, metrics, counters, dates or customer stories.
  - Copy rules: no em or en dashes, sentence-case buttons, curly apostrophes, no filler words (platform, solution, seamless, unlock, ecosystem, journey).
  - English only. Kontor, Kontore and Hausmarke go in `lang="de"`.
- **Brand.**
  - The k-square mark and the lowercase wordmark from `brand/`.
  - Ink, and amber as the only accent and only as light. Where maisa lights the part being discussed in bright green, Kontorship lights it amber.
  - Newsreader and Switzer from the existing self-hosted files. No new font and no new font host.
- **Grounds.**
  - The deep ground is Kontorship's harbour night `#1f2a36` (sampled from K11's water), with a rail tone one step away from it. Never green.
  - The light ground is either today's paper `#f3efe6` or a cleaner near-white you derive from it, because maisa's white is part of its feel. Proof both and recommend one.
- **Pictures.**
  - The existing graded set only: K01 to K12, the M0 film, the N2 letter and the cloth stills, in their one grade. No CSS or SVG filters on them.
  - No anchors, ship wheels, compasses, globes, network arcs, landmarks or people.
  - If the edition needs a picture that does not exist, list its slot, size and purpose; do not make one in this pass.
- **Standards.**
  - Text contrast at least 4.5:1 against the worst pixel behind it.
  - Focus always visible, and never hidden under a sticky rail or the nav.
  - Reflow at 320 px, forced colours, WebKit.
  - Desktop at 1440 × 900 (then 1280 × 800) is the deciding composition. The phone carries the same meaning with a clear tap target.
- **Boundaries (AGENTS.md).**
  - Ask first before any new dependency (Rive, Lottie, Framer Motion and Lenis included), analytics, cookies, third-party embeds, a push or a deploy.
  - GSAP and OGL are approved. SVG, CSS and the existing scripts can do everything here.

## 5. What this edition sets aside from v2, and nothing else

For this edition only, these rules from `DESIGN-v2.md` are lifted:

- **"The page itself is never dark" and "at most two dark moments".** The deep ground may carry whole chapters.
- **Pinning.** It is allowed only as CSS `position: sticky` chapter rails and as the footer reveal.
- **"Visible frames and ruled ledgers".** Fine rules may hold a diagram, at one weight.
- **"Any loop but the cloth".**
  - A short muted walkthrough film may loop while its chapter is selected and in view.
  - It pauses off screen, under reduced motion and with Save-Data on.
  - At most one plays at a time, with a visible pause control.
- **The type scale, grid and margins.** Restate them in the new contract.

Everything else in the v2 never list still binds, including:

- one primary button per screen;
- at most one amber element at rest per screen, plus one in response to the visitor;
- no parallax, scroll-scrubbing, scroll hijacking, smooth-scroll libraries, marquees, cursor followers, Ken Burns, counters or loaders;
- no content still hidden after a jump to an anchor.

## 6. A starting map (improve it in phase 1, and give your reasons)

Every chapter answers one of the three questions in `docs/creative-goal.md`:

- Who keeps the customer?
- What changes in a carrier negotiation when members commit volume together?
- Why would an owner trust the alliance with that volume?

The map follows the owner's decisions of 5 December: night ends after the carrier terms and gains, the portal gets its own paper spread, and the cloth sits on a bounded field of night.

| # | Chapter | Ground | Traits | Content | First gesture |
|---|---|---|---|---|---|
| 1 | Opening | light | 10 | H1 on two lines at left; lead and overture at right; a short link to the founding seats above the H1; the ship (K01 dusk and lit pair, or M0) full bleed below the copy | none: the ship's lights coming on are the motion |
| 2 | The problem | light | 8, 9 | the four pains as a ruled table with one mark per row; the kicker as a two-tone paragraph | none |
| 3 | How it works | deep, entered through K04's water | 1 to 4 | rail 1, "Pool your volume. Buy as one.": the buying desk as the two-thirds drawing | a slip lifts into pooled carrier terms while the customer ledger stays with its forwarder |
| | | | 2, 5 | rail 2: the four gains as panels that widen; phone: a horizontal sequence with the next card peeking | one panel widens, then its text and its condition arrive |
| 4 | Member portal | light, hard cut | 6 | three chapters (shipments, invoices, booked volume) around the one isometric container; the lanes table beside | choosing a chapter changes the drawing's state, and the same container stays recognisable |
| 5 | What it is not | light | 9 | the three statements, two-tone | none |
| 6 | The name | night field | ours | the printed cloth, the four Kontore, the story. maisa has nothing like it: keep it as the one signature object | the existing pull and city impressions |
| 7 | Who it is for | light | 4 | the text; the markets lead into the form | choosing a market previews the form |
| 8 | Joining | photograph | 7, 11 | the four steps as a keyboard slider over the K08 office, with the letter at step 3 | arrow keys, a click or a swipe move the step; the office stays still |
| 9 | Apply and footer | light, then night | 11 | the form; the K11 harbour footer rises from beneath | none |

The glyph clusters are the four-post family: a different state of the same four points beside each rail title. Judge them at 12 and 16 px on both grounds.

## 7. Motion for the edition

- **Keep v2's ladder.**
  - The house ease is `cubic-bezier(.14,.875,.33,.915)`; the light ease is `cubic-bezier(.45,0,.25,1)`.
  - The steps are 110, 260, 480, 1120 and 2400 ms, with a 120 ms stagger.
  - Keep v2's verified moves: line-rising headings, a nav that follows the ground, a lamp that comes on once, the LCP-safe hero.
- **Named additions only:**
  - Panel width: 480 ms on the house ease. The text arrives over 260 ms once the width is 90 % done.
  - Walkthrough step: the text opens in 480 ms, and the drawing's state changes in 480 ms on the light ease.
  - Footer reveal: layout only, no animation.
- **Reduced motion:**
  - States change with a 200 ms opacity change, with no width or translation animation.
  - The films hold their first or last frame.
  - The rails still stick, because sticking is layout, not motion.

## 8. Phases and checkpoints

**Phase 0: study** (keep it short).

- Open maisa.ai at 1440 × 900, 1280 × 800 and 390 × 844 with touch.
- Record a full scroll and every interaction in section 2, at full speed and at 0.25×.
- Measure what the study lacks:
  - section order and heights, and where the cuts fall;
  - how the rails stack, and how far they get;
  - the footer reveal;
  - the distance and duration of each reveal;
  - the walkthrough's timings.
- Save everything in `.shots/maisa-edition/study/` in the copy, with one notes page. For each trait: the measured value, what we take, and where we beat it.

**Phase 1: the contract.** Write the new `DESIGN.md` (version 3, maisa edition). It covers:

- what changes from v2, and why;
- the chapter map;
- the grounds, with measured contrast pairs;
- the type scale at 1440, 1280, 390 and 320;
- the grid and the rail geometry;
- the motion additions;
- an interaction table giving pointer, keyboard, first touch, reduced motion and no-JS for every interactive element;
- the budgets;
- the gates.

Then update `scripts/check-design.mjs` to the new composition:

- G3 and G4 may follow the new alignments, and G5 the new margins.
- G1, G2, G6, G7, G8 and G9 keep their thresholds.
- Add G10: every interactive drawing is reachable and operable by keyboard alone.
- Add G11: no focused element is covered by a sticky rail or the nav (WCAG 2.4.11).

**Phase 2: the proof, then stop.** Build only these, on the real page with the real copy and pictures:

- the opening;
- the cut into the deep chapter, with the rails stacking;
- the desk's first gesture;
- the gains panels.

Show both light grounds on the opening and on the cut. Deliver:

- the URL, http://127.0.0.1:4700/;
- matched screenshots of maisa, v2 and the edition at the same scroll positions, at 1440 × 900 and 390 × 844;
- a recording of each motion, at full speed and at 0.25×;
- your measured timings beside maisa's;
- one recommendation per open question.

Then stop and ask the owner to approve, change or reject, naming the exact choices. Do not build further before that answer. While you wait, keep working on study and gate work that does not depend on it.

**Phase 3: the build.** Build the rest of the map from the approved proof.

**Phase 4: QA.**

- **Checks you run.** Report the last lines of each:
  - `npm run build && node .claude/skills/awwwards/scripts/audit.mjs dist`: 0 FAIL;
  - `npx astro check`: 0 errors;
  - `node scripts/check-design.mjs http://127.0.0.1:4700/`: every gate passes.
- **The passes:**
  - WebKit, 320 px reflow, forced colours, reduced motion, no JavaScript, no WebGL;
  - LCP, CLS and INP on a throttled phone profile and on desktop;
  - transfer totals at first view and for the whole page.
- **Independent review.** Reviewers who did not build the edition:
  - **A blind critic** scores it from recordings and screenshots, without this brief or any earlier score. Floor: 9.0 overall; Design, Creativity, Motion and Interactivity each at least 9; every other area at least 8. After scoring, the critic answers three questions: what is pooled, whose customer is it, and what did the first gesture change?
  - **A spec reviewer** checks the edition against the new `DESIGN.md` and `AGENTS.md` and works the phone version by touch.
  - **A clone test.** A third reviewer sees six matched crops of maisa and the edition with the marks hidden. They must always tell which is which, and must rate the edition's craft equal or better.

Fix and repeat until every floor holds. The builder never grades its own work. If you can run subagents, use them for the study and the reviews.

**Phase 5: the report.**

- What the owner can open: the URL and the recordings.
- What was tested: the commands with the last lines of their output.
- The scores, recorded as the reviewers' judgments.
- What is still an assumption.
- The open `[NEED: ...]` items and the new labels awaiting approval.
- The pictures the edition would need.
- The decision needed next.

Never push or deploy. Which edition ships is the owner's choice.

## 9. When rules meet

- Inside the copy, this prompt wins over `DESIGN-v2.md`.
- `AGENTS.md`'s sources, clearances and boundaries always win over both.
- When a choice belongs to the owner, present it with your recommendation and keep working on everything that does not depend on it.
