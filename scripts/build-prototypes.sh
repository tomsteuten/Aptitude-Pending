#!/usr/bin/env bash
# Builds old prototypes, unchanged except for their storage names, into public/pNN/
# so they can be played side by side at /Aptitude-Pending/pNN/ (index: /Aptitude-Pending/versions/).
#
# Usage: scripts/build-prototypes.sh [path to a full (non-shallow) clone]
# The builds are committed, so the Pages workflow does not run this.
#
# The one change to each prototype: every 'aptitude-pending…' storage key, lock and
# channel name gets a -pNN suffix, so prototypes never load each other's saves.
# A dev "Skip" script (public/dev-skip.js) is added to each page; it only shows with ?dev.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${1:-$ROOT}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# number:commit
PROTOTYPES=(
  "05:6192eb2" "07:3ea230e" "08:ae60c25" "10:103f92c" "12:4ed56f1"
  "13:a90492c" "20:db88f73" "28:91c4860" "30:8d6d247"
)

for entry in "${PROTOTYPES[@]}"; do
  n="${entry%%:*}"; commit="${entry##*:}"
  dir="$WORK/p$n"
  echo "== p$n ($commit)"
  mkdir -p "$dir"
  git -C "$SRC" archive "$commit" | tar -x -C "$dir"
  ln -s "$ROOT/node_modules" "$dir/node_modules"
  # Isolate saves, locks and cross-tab channels per prototype.
  find "$dir/src" -name '*.ts' -exec sed -i -E "s/(['\"\`])aptitude-pending/\1aptitude-pending-p$n/g" {} +
  # __BUILD__ falls back to the commit when there is no git checkout.
  sed -i "s/|| 'dev'/|| '$commit'/; s/return 'dev'; }/return '$commit'; }/" "$dir/vite.config.ts"
  # Shared dev skip, only active with ?dev.
  sed -i 's#</head>#  <script src="/Aptitude-Pending/dev-skip.js" defer></script>\n</head>#' "$dir/index.html"
  rm -rf "$ROOT/public/p$n"
  (cd "$dir" && GITHUB_SHA="$commit" npx vite build --base="/Aptitude-Pending/p$n/" --outDir "$ROOT/public/p$n" --emptyOutDir --logLevel warn)
done
echo "Done."
