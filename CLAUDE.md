@AGENTS.md

## Claude Code

- /awwwards leads the design. User-level design skills (frontend-design, the Figma plugin, voyfai-design-system) are switched off in `.claude/settings.json`, so it is the only voice on the look.
- Run the awwwards scripts from the repo root by their repo-relative path (`node .claude/skills/awwwards/scripts/<name>.mjs`), not the absolute path the skill suggests. The relative form is pre-approved.
- LCP and accessibility diagnosis belongs to the `site-auditor` subagent, which preloads /debug-optimize-lcp and /a11y-debugging. Hand misses to it instead of running those skills in the main session.
- A Stop hook runs `npm run build` when site files changed. If it blocks, fix the error it prints.
