#!/bin/bash
set -eu
cd -- "$(dirname -- "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v npm >/dev/null; then
  echo "Install Node.js with npm before playing. See README.md."
  exit 1
fi
if [ ! -x node_modules/.bin/vite ]; then
  echo "First setup requires npm ci --ignore-scripts in this checkout. See README.md."
  exit 1
fi
exec npm run play:solo
