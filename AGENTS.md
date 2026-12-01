# kontorship.com

One-page marketing site for Kontorship, a trade network. Static files only, served by GitHub Pages at https://kontorship.com. There is no server side.

Status: not built yet. The repo holds a "Coming soon" `index.html` and `CNAME`. Brand assets supplied by the owner go in `Kontorship_Asset_Pack/`. Use them before anything generated or stock.

## Who owns what

One owner per job. Read the owner's file before doing that job, and don't restate its rules anywhere else.

| Job | Owner | Writes |
|---|---|---|
| Positioning, audience, proof points | `.claude/skills/product-marketing/SKILL.md` | `.agents/product-marketing.md` |
| First copy draft | `.claude/skills/copywriting/SKILL.md` | `copy.md` |
| Concept, art direction, build, visual QA, launch assets | `.claude/skills/awwwards/SKILL.md` | `DESIGN.md`, the site |
| Diagnosing a slow LCP or failed accessibility check | `.claude/skills/debug-optimize-lcp/`, `.claude/skills/a11y-debugging/` | findings only |

Order: product-marketing, then copywriting, then awwwards phases 0 to 5.

- `copy.md` is the first draft. Once `src/data/site.ts` exists it is the only copy source, and copy edits go there.
- Copy follows the awwwards Copy hard rules. Where copywriting's examples differ (dashes, title-case buttons), the awwwards rules win.
- Once `DESIGN.md` exists it is the design contract: palette, type, grid, motion and the signature moment come from it and nowhere else.

## Decisions already taken

- Stack: Astro with static output, `site: 'https://kontorship.com'`, no `base`. GSAP, Lenis and OGL as the awwwards engine ships them. npm only.
- create-astro won't scaffold into a non-empty folder (with `--yes` it picks a random subfolder). Scaffold into a temp folder, move the files to the repo root, merge `.gitignore`, delete the old `index.html`, and move `CNAME` to `public/CNAME`.
- One page plus a designed 404. The awwwards rules for inner pages and page transitions don't apply. The QA critic scores Animations/Transitions on continuity between sections instead of between pages.
- Organization JSON-LD, not Person.
- No invented customers, metrics, logos or quotes. Missing proof is written as `[NEED: ...]` and stays visible until the owner supplies it.
- Deploy: a GitHub Actions workflow builds, runs the gate, fails if `dist/` contains `[NEED:`, then publishes `dist/` with withastro/action. Pages is already set to deploy from GitHub Actions, and the site is private Pages (repo access required). Until that workflow exists, pushes publish nothing and the last "Coming soon" deploy stays live.

## Commands (after scaffolding)

- Install: `npm ci`
- Dev server: `npm run dev` (port 4321)
- Build: `npm run build`, output in `dist/`
- Gate: `npm run build && node .claude/skills/awwwards/scripts/audit.mjs dist` (exit 1 on any FAIL)
- Visual QA: awwwards SKILL.md Phase 4, run from the repo root.

## Done means

- Copy or content change: the gate passes.
- Visual or motion change: the gate passes, and an awwwards QA pass on a production build met its Phase 4 exit criteria.
- Report the commands you ran with the last lines of their output.

## Boundaries

- Ask first: new dependencies, analytics or tracking, third-party embeds, fonts from a new host, a second animation or WebGL library, changes to `CNAME` or the Pages settings, any push or deploy.
- Never: commit secrets; edit `dist/`; edit files under `.claude/skills/` (pinned copies, see `.claude/SKILLS.md`); fill a `[NEED: ...]` with made-up content.
