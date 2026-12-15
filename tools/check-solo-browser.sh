#!/bin/bash
# Local-only packaged game tests. Each suite uses its own browser context.
set -u
output=$(mktemp -d .local/solo-browser-XXXXXX) || exit 1
echo "$output"
run_suite() {
  local name=$1
  shift
  if node "$@" > "$output/$name.log" 2>&1; then
    echo "$name passed"
  else
    echo "$name failed"
    tail -15 "$output/$name.log"
    return 1
  fi
}
run_suite return tools/return-portable.mjs &
garden=$!
failed=0
run_suite portable tools/check-portable.mjs || failed=1
run_suite inkwood tools/check-solo-inkwood.mjs || failed=1
run_suite trades tools/check-solo-trades.mjs || failed=1
run_suite hollow tools/briar/browser.mjs || failed=1
run_suite court tools/briar/court-browser.mjs || failed=1
run_suite shuffle tools/briar/shuffle-browser.mjs 50 || failed=1
run_suite audit tools/briar/audit-browser.mjs 50 || failed=1
wait "$garden" || failed=1
exit "$failed"
