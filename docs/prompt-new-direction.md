# Kontorship, a completely new direction: build prompt

For a new agent session (Claude Code or Codex) opened in `/Users/eliemajorel/voyfai-work/kontorship`. Paste everything below the line, or say: "Read docs/prompt-new-direction.md and carry it out." Written 2026-12-06.

---

You are the creative director, designer and design engineer for a new kontorship.com. Three designs exist, and the owner has chosen none of them. Start again from the idea up.

You may reuse exactly three things: the pictures, the logo and the brand. Everything else is yours to invent: the concept, the page's structure, its layout, its motion and every component.

The owner will judge the result in ten seconds on a laptop. They will compare it with the best product-company sites they know and with the three designs they have already seen. It has to be plainly a different site, and plainly better.

## 0. Your own folder (first, once)

Other sessions are working in the neighbouring folders. Never write to them.

| Folder | What it is | Preview |
|---|---|---|
| `kontorship` | Version 2, still being changed | http://127.0.0.1:4400/ |
| `kontorship-v3` | The maisa edition, not chosen | http://127.0.0.1:4710/ |
| `kontorship-maisa` | Another session's attempt | may be on 4700 |

1. **Wait for quiet.** In `kontorship`, run `find src public docs DESIGN.md -mmin -5`. If anything changed in the last five minutes, wait until nothing has.
2. **Copy it:**
   ```sh
   rsync -a --exclude node_modules --exclude dist --exclude .astro --exclude .shots --exclude .playwright-mcp --exclude .git --exclude 'Kontorship_Asset_Pack/mood_images_DO_NOT_PUBLISH' /Users/eliemajorel/voyfai-work/kontorship/ /Users/eliemajorel/voyfai-work/kontorship-v4/
   ```
3. **Install and snapshot.** In the copy, run `npm ci`, then `git init -q && git add -A && git commit -qm "Baseline: v2 snapshot"`. Local history only: never add a remote and never push.
4. **Mark it.**
   - Rename the copy's `DESIGN.md` to `DESIGN-v2.md`. It is history now, not a contract.
   - Add this line at the top of the copy's `AGENTS.md`: "This folder is the new direction for kontorship.com (kontorship-v4). DESIGN-v2.md is history; DESIGN.md is written in phase 3."
5. **Serve it on its own port,** 4720 if it is free: `node .claude/skills/awwwards/scripts/serve.mjs dist --port 4720`. `scripts/check-design.mjs` defaults to port 4400, which is version 2, so always pass your own address.

From here on, work only inside `kontorship-v4`.

## 1. What you keep

**The three things you may reuse:**

1. **The pictures.**
   - Everything in `src/assets/pictures/`: K01 to K12, the dusk and lit pairs, the M0 film, the N2 letter. `PROVENANCE.md` says what each is.
   - Use them at any size and in any crop. Cut crops from the approved takes without regrading, filtering or upscaling, and record each cut.
   - Do not generate new pictures in this pass. If a route needs one, list its slot, size and purpose.
2. **The logo.** The k-square mark and the lowercase wordmark in `brand/`, unchanged.
3. **The brand.**
   - The name and its meaning: Kontor plus ship, and the Hanseatic story, sourced in `copy.md`.
   - The colours: ink `#1d1a16`; near-white `#fcfaf5` or paper `#f3efe6`; harbour night `#1f2a36`; amber `#e8a020` as the one accent.
   - The type: Newsreader and Switzer from the self-hosted files, at any size and in any composition. No new font without asking.
   - The four-post marks (`src/assets/marks/four-posts.ts`) come from the logo. Use them or drop them.

**Two things that are not design and cannot change:**

4. **The words and the facts.**
   - Only `src/data/site.ts`, which comes from the owner's cleared teaser. You may regroup, reorder, split across screens and cut for length. You may not rewrite a claim or add one.
   - Every cleared topic stays reachable: what Kontorship is, the problem, how it works, the four gains, the portal, the lanes, what it is not, the name, who it is for, joining and applying. The legal page and the 404 stay too.
   - A fact you lack is a visible `[NEED: ...]`.
   - No prices, percentages, rates, product names or the parent company's name. No invented members, logos, quotes, numbers or dates.
   - Copy rules: no em or en dashes, sentence-case buttons, curly apostrophes, English only, German words in `lang="de"`.
5. **`AGENTS.md`:** its sources, clearances and boundaries. Ask first before any new dependency, font host, analytics, embed, push or deploy.

## 2. What you leave behind

The owner has seen all of this and asked for "a completely different direction". None of it may be the basis of the new design, and none of its signature moves may reappear.

- **Version 1** (rejected as "sloppy and not premium"): a dark page, a giant fitted grotesque, visible grid rails, amber square markers, the cloth everywhere.
- **Version 2, "One evening in the harbour":**
  - a warm editorial page;
  - pictures that melt into the paper;
  - the ship low on the right under a serif headline;
  - an engraved buying desk;
  - the cloth as the one signature object;
  - a 10 px rise as almost the only motion.
- **The maisa edition:**
  - a two-column opening under an announcement bar;
  - a night chapter with stacking title bars;
  - the gains as widening picture panels;
  - a deck-load diagram.

The owner called the engraved desk "too old fashioned". Shown a modern diagram in the same layout, they asked for a new direction altogether. Read that as: not heritage, not quiet, and not a restyle of what exists.

**What the owner has liked, in their own words and choices:**

- maisa.ai's "animation and transitions of the different sections";
- "bicolor / white and with another color for sections and contrast";
- the near-white ground over the warm paper;
- desktop as the deciding view;
- the references parloa.com, taktile.com, gozauber.com, juna.ai and maisa.ai;
- the bar: "should win multiple Webby awards" and "the best website for a B2B freight forwarding network in the world".

You may read the earlier work for evidence, read only. The measured study of maisa.ai's motion is `kontorship-v3/.shots/maisa-edition/study/NOTES.md`.

## 3. Phase 1: find the owner's corner before you design

Twice, a whole direction was built before the owner could say it was the wrong corner. So ask first, with pictures, cheaply.

Build a taste board: five either/or pairs, ten tiles. Each tile is a quick but real render at 1440 × 900 with the real headline, the real logo and real pictures. Spend half a day at most; these are sketches, not designs.

| Pair | One tile | The other tile |
|---|---|---|
| Ground | A light first screen | A dark first screen |
| Lead | The picture leads: full bleed, few words | The words lead: type is the image, the picture is small or absent |
| Headline voice | Newsreader, the serif | Switzer, the grotesque |
| Temperature | Calm and still | Kinetic: something moves or answers at once (show it as a short recording) |
| Density | One idea per screen | A rich first screen: proposition, proof points and the way in together |

Put the ten tiles on one page. Ask the owner to pick one of each pair, and to name the single tile they like most and the one they like least. Then stop for the answer.

## 4. Phase 2: three routes inside that corner

Design three complete concepts that all sit in the corner the owner picked.

- **Keep them independent.** If you can run subagents, give each route to a separate designer. Each gets this brief, the owner's picks and a different starting word, and none sees the others' work. Otherwise design them on separate days of thought, and finish one before starting the next.
- **Each route has a concept card** on one page:
  - its name, and the idea in one sentence;
  - what a visitor sees, does and understands in the first ten seconds;
  - the signature moment, the one thing a visitor would describe to a colleague;
  - how the pictures are used, and how the type is used;
  - the motion verb;
  - what the route refuses.
- **Each route is proofed on the real stack:**
  - the first screen at 1440 × 900 and at 1280 × 800;
  - one inner moment that carries the signature interaction;
  - a 15-second recording;
  - one phone still at 390 × 844.
- **Difference test.** The routes differ from one another on at least four of these seven axes: ground, role of the pictures, headline type, layout system, navigation model, signature interaction, motion verb. Show the axes as a table.
- **Burn test.** Set each route beside version 2 and the maisa edition at the same scale. A stranger must not call it a version of either.
- **Comprehension test.** After ten seconds with each first screen, a stranger can say what members pool and who keeps the customer.

Present the three with your recommendation and the three test results. Then stop for the owner's choice. They may pick one or name parts to combine.

## 5. Phase 3: contract, build, QA

1. **Contract.** Write `DESIGN.md` (version 4) for the chosen route. It covers:
   - the concept;
   - the page from top to bottom;
   - grounds, with measured contrast;
   - the type scale at 1440, 1280, 390 and 320;
   - the grid;
   - the motion vocabulary;
   - an interaction table giving pointer, keyboard, first touch, reduced motion and no JavaScript for every interactive element;
   - the budgets.

   Rewrite `scripts/check-design.mjs` for the new composition; the floors in section 6 are its gates.
2. **Build** the whole page, the 404 and the legal page.
3. **QA.**
   - **Checks you run.** Report the last lines of each: `npm run build && node .claude/skills/awwwards/scripts/audit.mjs dist` (0 FAIL), `npx astro check` (0 errors), and every gate against your own port.
   - **Passes:** WebKit, 320 px reflow, forced colours, reduced motion, no JavaScript. Measure speed and weight on a desktop profile and on a throttled phone profile.
   - **Independent review.** Reviewers who did not build it:
     - A blind critic scores from recordings and screenshots, without this brief. Floor: 9.0 overall; Design, Creativity, Motion and Interactivity each at least 9; every other area at least 8. The critic then answers: what is pooled, whose customer is it, and what did the first gesture change?
     - A spec reviewer checks the build against `DESIGN.md` and `AGENTS.md` and works the phone version by touch.

   The builder never grades its own work. Fix and repeat until the floors hold.
4. **Report:**
   - what the owner can open;
   - what was tested, with the last lines of the output;
   - the scores, as the reviewers' judgments;
   - what is still an assumption;
   - every new label and every `[NEED: ...]`;
   - the pictures the route would need;
   - the decision needed next.

## 6. The floors (no route may drop these)

- Text contrast at least 4.5:1 against the worst pixel behind it.
- Focus always visible and never covered.
- Every pointer behaviour has a keyboard and a first-touch equivalent.
- Reduced motion and no JavaScript give complete pages, with nothing out of reach.
- Reflow at 320 px with no sideways scroll.
- One primary action per screen.
- Main picture painted in under 2.0 s on a desktop on cable and under 2.5 s on a mid-range phone on 4G.
- Layout shift under 0.05; interactions under 200 ms.
- Whole page, film included, at or under 3 MB.
- No third-party requests.
- No scroll hijacking.

Every other rule in the old never lists is void. If the route wants parallax, pinning, loops, large type or a dark page, it may have them, as long as the floors hold and the motion means something.

## 7. Working rules

- **Desktop at 1440 × 900 decides.** The phone carries the same meaning with a clear tap target.
- **Show, then ask.** Never build past a checkpoint without the owner's answer. Ask with concrete choices and one recommendation, and keep working on what does not depend on the answer.
- **Plumbing may stay; looks may not.** Keep code that is only plumbing if it serves the new idea: the picture pipeline, the dusk-and-lit pair loader, the form logic. Carry over no component's look.
- **When rules meet:** `AGENTS.md` wins, then this prompt. `DESIGN-v2.md` decides nothing.
- **Never push or deploy.**
