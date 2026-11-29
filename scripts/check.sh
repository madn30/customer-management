#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

step() { printf '\n==> %s\n' "$1"; }

[ -d node_modules ] || npm ci
[ -d client/node_modules ] || npm --prefix client ci
[ -d server/node_modules ] || npm --prefix server ci

step 'Format check (Prettier)'
npm run format:check

step 'Type check (client and server)'
npm run typecheck

step 'Client: build'
npm run build

step 'Client: vulnerable npm packages'
npm --prefix client audit --audit-level=high --omit=dev

step 'Server: vulnerable npm packages'
npm --prefix server audit --audit-level=high --omit=dev

printf '\nAll checks passed.\n'
