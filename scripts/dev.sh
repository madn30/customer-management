#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

[ -d client/node_modules ] || npm --prefix client ci
[ -d server/node_modules ] || npm --prefix server ci

exec node scripts/dev.mjs
