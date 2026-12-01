# Project skills

The skills in `.claude/skills/` are copies pinned to the commits below, reviewed before they were added (2026-12-01). Don't edit them in place. To update one, copy the new version from upstream, review the diff, and change its row here.

| Skill | Source | Commit | License | Notes |
|---|---|---|---|---|
| awwwards | github.com/juliobsz/skills, `awwwards/` | 65131d38dc5206b7cac77464fe98b40137d1a5fc | MIT | Full folder, including `scripts/`. The scripts fetch fonts (Fontshare, Google Fonts), placeholder photos (picsum.photos) and, only when it isn't installed locally, axe-core 4.14.0 from jsDelivr with a pinned sha384. No telemetry. |
| product-marketing | github.com/coreyhaines31/marketingskills, `skills/product-marketing/` | 2bf95edb4ebd37198ab7fd18b99ba95c2145ec64 | MIT | `evals/` left out. |
| copywriting | github.com/coreyhaines31/marketingskills, `skills/copywriting/` | 2bf95edb4ebd37198ab7fd18b99ba95c2145ec64 | MIT | `evals/` left out. |
| debug-optimize-lcp | github.com/ChromeDevTools/chrome-devtools-mcp, `skills/debug-optimize-lcp/` | 4025927176126634c454e2bce64f703ba0afd357 | Apache-2.0 | Needs the `chrome-devtools` MCP server. Preloaded into the `site-auditor` subagent. |
| a11y-debugging | github.com/ChromeDevTools/chrome-devtools-mcp, `skills/a11y-debugging/` | 4025927176126634c454e2bce64f703ba0afd357 | Apache-2.0 | Same. |

## Left out on purpose

Each would compete with an owner above for the same job:

- Impeccable, Taste Skill, Hallmark, ui-ux-pro-max, frontend-design, Superdesign: a second voice on the look.
- jury (same repo as awwwards): the awwwards QA loop already runs the same blind critic.
- Emil Kowalski's motion skills, the Lenis and GSAP skills: a second voice on motion, which the awwwards engine owns.
- copy-editing, Humanizer: overlap copywriting and the awwwards audit's AI-copy checks.
- web-quality-skills, Vercel web-design-guidelines: overlap the awwwards audit and the gate.

Add one only if the concept needs a job that nobody owns yet (for example a procedural shader or a 3D scroll world), and give it a single job. New skills come in as pinned, reviewed copies listed here, never through a global (`-g`) or unpinned install. That includes the `anatomy` install that the awwwards final message suggests.
