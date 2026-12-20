#!/usr/bin/env bash
# Syncs the Cloudflare/nitro output into dist/.
# Kept as a file (instead of an inline package.json script) so that extra CLI
# arguments appended by the build runner are ignored instead of being pasted
# after `fi`, which would be a shell syntax error.
set -euo pipefail

if [ -n "${VERCEL:-}" ]; then
  echo "Vercel: using native Nitro build output; skipping Cloudflare sync."
  exit 0
fi

if [ -d .output/public ]; then
  rm -rf dist
  mkdir -p dist
  cp -r .output/public/. dist/
  cp -r .output/server dist/server
else
  echo "Skipping dist sync: .output/public not found (non-Cloudflare preset)."
fi
