#!/usr/bin/env bash
# Stop hook: when site sources changed since the last passing build, run `npm run build`.
# Exit 2 keeps Claude working and shows it stderr. No-op until the site is scaffolded.
set -uo pipefail
input=$(cat)

# Without jq the loop guard below can't work, so never block.
command -v jq >/dev/null 2>&1 || exit 0

# Block at most once per turn: if this hook already sent Claude back, let it stop.
[ "$(printf '%s' "$input" | jq -r '.stop_hook_active // false' 2>/dev/null)" = "true" ] && exit 0

# Build the tree Claude is working in (a worktree when it entered one), not always the start folder.
cwd=$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)
root=$(git -C "${cwd:-${CLAUDE_PROJECT_DIR:-.}}" rev-parse --show-toplevel 2>/dev/null) || root="${CLAUDE_PROJECT_DIR:-.}"
cd "$root" || exit 0

[ -f package.json ] || exit 0
node -e 'process.exit(require("./package.json").scripts?.build ? 0 : 1)' 2>/dev/null || exit 0

hash=$(find src public package.json package-lock.json astro.config.mjs astro.config.ts astro.config.mts tsconfig.json -type f -print0 2>/dev/null \
  | LC_ALL=C sort -z | xargs -0 shasum 2>/dev/null | shasum | cut -c1-40)
[ "$hash" = "$(cat .claude/.last-build-pass 2>/dev/null)" ] && exit 0

if ! out=$(npm run -s build 2>&1); then
  printf 'npm run build failed. Fix it before finishing:\n%s\n' "$(printf '%s' "$out" | tail -n 40)" >&2
  exit 2
fi
mkdir -p .claude && echo "$hash" > .claude/.last-build-pass
exit 0
