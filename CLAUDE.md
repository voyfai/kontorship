@AGENTS.md
@.agents/design-review.md

## Claude Code

- Design is led by /awwwards together with the frontend-design skill (switched back on 2026-12-03 at the owner's request). The Figma plugin and voyfai-design-system stay off in `.claude/settings.json`. Where the two skills disagree, DESIGN.md decides.
- Run the awwwards scripts from the repo root by their repo-relative path (`node .claude/skills/awwwards/scripts/<name>.mjs`), not the absolute path the skill suggests. The relative form is pre-approved.
- LCP and accessibility diagnosis belongs to the `site-auditor` subagent, which preloads /debug-optimize-lcp and /a11y-debugging. Hand misses to it instead of running those skills in the main session.
- A Stop hook runs `npm run build` when site files changed. If it blocks, fix the error it prints.
