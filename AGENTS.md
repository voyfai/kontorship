# kontorship.com

One-page marketing site for Kontorship, a buying alliance for independent freight forwarders. Static files only, served by GitHub Pages at https://kontorship.com. There is no server side.

Status: v2 (the warm editorial rebuild) in progress. See Phases.

Read the [owner's design review checklist](.agents/design-review.md) before changing or reviewing the site, including local proofs. Verify the applicable checks on the rendered page before sharing a revision. Record durable owner corrections in that checklist as they arrive. Keep current design values in `DESIGN.md` and proof decisions in `docs/creative-goal.md`.

## Sources

- `Kontorship_Asset_Pack/README.txt` is binding. Read it before using anything in the pack. `mood_images_DO_NOT_PUBLISH/` is git-ignored and never enters `src/` or `public/`.
- `brand/` holds the logo redrawn from the Founding Member pitch (the owner has no vector source). It is the only logo source.
- Content source of truth (owner, 2026-12-02): the owner's "Kontorship teaser" page, saved as `.agents/source-teaser.md`. Its sections, facts and wording are cleared for publication and win over every older document. Use it for content only: its navy, gold and serif look, seal logo and ship drawing are not the brand (see Identity).
- The owner's brand strategy, pitch decks, membership memo and Notion pages are confidential and stay outside the repo. Nothing from them is published unless it is also in the teaser. Prices, percentages, rates, product names and the parent company's name are not cleared.
- Exception (owner, 2026-12-04): the brand strategy (`Kontorship_Brand_Strategy.docx`, kept outside the repo) is cleared for one page, `kontorship.com/brand`: the brand page (logo, colours, values, the story). It shows today's branding (`DESIGN.md`), not the document's own palette, type or seal. Prices, percentages, rates, product names and the parent company's name stay excluded there too, and so do the trademark and domain strategy unless the owner clears them; the page never claims the name is trademark-clear.

## Who owns what

One owner per job. Read the owner's file before doing that job, and don't restate its rules anywhere else.

| Job | Owner | Writes |
|---|---|---|
| Positioning, audience, proof points | `.claude/skills/product-marketing/SKILL.md` | `.agents/product-marketing.md` |
| First copy draft | `.claude/skills/copywriting/SKILL.md` | `copy.md` |
| Concept, art direction, build, visual QA, launch assets | `.claude/skills/awwwards/SKILL.md` | `DESIGN.md`, the site |
| Diagnosing a slow LCP or failed accessibility check | `.claude/skills/debug-optimize-lcp/`, `.claude/skills/a11y-debugging/` | findings only |
| Deploy workflow | main session, in awwwards Phase 5 | `.github/workflows/` |

Order: product-marketing, then copywriting, then awwwards phases 0 to 5.

- `copy.md` is the first draft. Once `src/data/site.ts` exists it is the only copy source, and copy edits go there.
- Copy follows the awwwards Copy hard rules. Where copywriting's examples differ (dashes, title-case buttons), the awwwards rules win.
- Once `DESIGN.md` exists it is the design contract: palette, type, grid, motion and the signature moment come from it and nowhere else.
- copywriting mentions skills that are not installed (copy-editing, cro). Use its own `references/ai-tells.md` instead.

## Phases

- v0, coming soon: built (one screen: the mark as cloth held on the four Kontore). Superseded by v1 before it shipped.
- v1, built (owner, 2026-12-02), then rejected by the owner on 2026-12-03 as not premium enough; kept for reference in `.shots/v1-backup/`: the full one-pager from the teaser's sections: hero, the problem, the offer, what Kontorship is not, the name, who it is for, how joining works, apply. It carries a call to action ("Apply for a founding seat") and an application form. The owner's bar: as good as or better than parloa.com, taktile.com, gozauber.com and juna.ai, with grit and personality, and extreme attention to detail.
- v2, approved and in build (owner, 2026-12-03): the same sections and copy, rebuilt on `DESIGN.md` version 2 ("One evening in the harbour": warm paper, Newsreader and Switzer, colour pictures in one grade that melt into the page, amber only as lamplight, the cloth once in the name section). The owner's designer makes the pictures from `docs/visuals-brief.md`; until they arrive, toned stand-ins with visible `[NEED: ...]` markers fill the slots on the private preview.
- The application form needs somewhere to send to. A third-party form service is ask-first; until the owner picks one or confirms the mailbox, the form says plainly that it is not connected and nothing is sent.

## Decisions already taken

- Identity (owner, 2026-12-01): the Founding Member pitch identity is the brand: the k in a square and the lowercase sans wordmark, with one amber accent. Since v2 (owner, 2026-12-03) the page is warm paper and ink with a serif for headings, as `DESIGN.md` sets out; the logo is unchanged. The Hanseatic Kontor story drives the concept and the signature moment. The asset pack's navy, gold and parchment tokens, its serif, seal and draft marks are still set aside. No anchor, ship wheel or compass anywhere.
- Concept limits: a map or list shows only the historical Kontore, labelled as history, or real members. Copy never claims the name is trademark-clear or "never used".
- Language: English only. German words used as foreign words (Kontore, Konvent, Hausmarke) go in `<span lang="de">`. Names are exempt.
- Stack: Astro with static output, `site: 'https://kontorship.com'`, no `base`. GSAP and OGL. No smooth-scroll library since v2 (`DESIGN.md`, Motion): Lenis is not used. npm only.
- v0 is one screen with no scroll and no second designed page, so it uses GSAP's ticker and OGL directly (`src/scripts/`) and none of the awwwards engine files.
- Packages approved for the scaffold: astro, gsap, lenis, ogl, @astrojs/sitemap, and as dev dependencies playwright, axe-core, @astrojs/check, typescript. After installing playwright, run `npx playwright install chromium` once.
- create-astro won't scaffold into a non-empty folder (with `--yes` it picks a random subfolder). Scaffold into a temp folder. Delete the template's `AGENTS.md`, `README.md` and `.vscode/` there, then move the rest to the repo root without overwriting (`rsync --ignore-existing`), merge `.gitignore` by hand, delete the old `index.html`, and move `CNAME` to `public/CNAME` (approved). Afterwards `git diff --stat AGENTS.md CLAUDE.md` must be empty.
- `references/astro.md` deviations: its layout imports `../styles/base.css`, which the engine doesn't define, so create that file and import `engine.css` from it. Its JSON-LD is Person; write Organization.
- Pages: one page, a designed 404, one legal page (legal notice and privacy) linked from every footer, and (owner, 2026-12-04, to be built after the one-pager) the brand page at `/brand`. The awwwards rule for required inner pages doesn't apply. The legal page is plain and is not scored.
- Placeholders: awwwards Phase 0 assumptions and its "honest placeholders" don't apply here. No invented customers, metrics, logos, quotes, places or dates. Any missing fact is written `[NEED: ...]` and stays visible until the owner supplies it. Never `placeholder: true`.
- Pictures (owner, 2026-12-04): the owner's designer is a separate Codex session that the owner drives. It delivers picture files only, into `src/assets/pictures/` with new take numbers, and never edits code, styles, data or `DESIGN.md`; Claude wires the files in and makes every code change. Before a long write, check that no other writer is active (recent mtimes under `src/` and `public/`). Open retakes: `docs/visuals-retakes.md`.
- Historical images come only from public-domain or openly licensed sources, with source URL and licence recorded in `src/data/site.ts` and credited on the page. Each historical claim has a source in `copy.md`.
- Password gate (owner, 2026-12-07: "the whole site the password is "kontor". it is just that I want to gate it until it is fully done"): while the repository secret `KONTORSHIP_GATE_PASSWORD` is set, the deploy publishes every page behind a password page (`src/gate/`, `scripts/gate.mjs`, checked with `scripts/check-gate.mjs`). The pages are encrypted in the files; pictures, films and fonts are not. While gated, the `[NEED: ...]` check does not stop the deploy, robots.txt closes the site and there is no sitemap. To publish openly, delete the secret and set the repository variable `KONTORSHIP_PUBLIC` to `true` (without either the deploy refuses to run); then the ship check and the Go-live order below apply again, and the published `/sw.js` retires the gate's worker in browsers that used the preview.
- Deploy: the GitHub Pages workflow on `main` has a manual trigger. It runs the ship check (the gate's version of it while the password is set) as the `build-cmd` of withastro/action, then a separate job publishes with actions/deploy-pages. Since the first deploy on 2026-12-07 the site is public at https://kontorship.com, behind the password page; repo access is not needed to see it.

## QA additions to awwwards Phase 4

- Append these lines to the critic brief, and nothing else: "Single-page site by design: score Animations/Transitions on continuity from intro to hero and between sections. There are no case studies: score Content on voice and specificity. Any `[NEED: ...]` text marks proof the owner still owes: do not score its absence. Also score Interactivity: does the page answer the visitor in a way that belongs to the idea."
- v0 exit profile: the audit's thin-content warning is accepted, and the critic's Content score may stay below 8 if its only complaint is that there is little content.
- Beyond Chromium: a WebKit pass (screenshots, console errors, overflow) with Playwright's webkit, already in the local cache. Reflow at 320 CSS px wide and with `forced-colors: active` must keep all content readable.
- Motion is judged from a screen recording of the production build, not only from stills.

## Commands (after scaffolding)

- Install: `npm ci`
- Dev server: `npm run dev` (port 4321)
- Build: `npm run build`, output in `dist/`
- Gate: `npm run build && node .claude/skills/awwwards/scripts/audit.mjs dist` (exit 1 on any FAIL). It ignores `[NEED:` on purpose.
- Ship check: `npm run build && node .claude/skills/awwwards/scripts/audit.mjs dist && ! grep -rqF '[NEED:' dist`
- Visual QA: awwwards SKILL.md Phase 4, run from the repo root.

## Done means

- Copy or content change: the gate passes.
- Visual or motion change: the gate passes, and an awwwards QA pass on a production build met its Phase 4 exit criteria. Two passes for a first build, one for later changes.
- Report the commands you ran with the last lines of their output.

## Go-live, in this order

1. The ship check passes and the legal page names the operator.
2. The deploy workflow is on `main` and the owner approved the push.
3. The owner switches Pages to public.
4. `https://kontorship.com` loads in a logged-out browser.
5. The contact address is shown only after a test mail to it was received and answered.

## Boundaries

- Ask first: dependencies beyond the approved list, analytics or tracking, cookies, third-party embeds, fonts from a new host, a second animation or WebGL library, changes to `CNAME` (other than the scaffold move) or the Pages settings, any push or deploy.
- Never: commit secrets; commit or publish confidential source material; edit `dist/`; edit files under `.claude/skills/` (pinned copies, see `.claude/SKILLS.md`); fill a `[NEED: ...]` with made-up content.
