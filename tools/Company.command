#!/bin/bash
# Reopen an already prepared local company. Never create or replace a save on launch.
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
url='http://127.0.0.1:4297/'
ready(){
 local page
 page=$(curl --noproxy '*' --max-time 2 -fs "$url") || return 1
 [[ "$page" == *'id="begin"'* && "$page" == *'/api/town/login'* && "$page" == *'Idle Hands II'* ]]
}
show_game(){
 echo "Ledgerwick is ready at $url"
 if [[ "${IH2_OPEN_BROWSER:-1}" == 1 ]]; then open "$url" || echo "Open $url in your browser."; fi
}
if ready; then
 show_game
 exit 0
fi
if [[ ! -f dist/index.html || ! -d node_modules ]]; then
 echo 'This checkout needs npm ci and npm run build first.'
 exit 1
fi
if [[ -z "${IH2_DATABASE_URL:-}" ]]; then
 work="$PWD/.local/company-db"
 pg="${IH2_NATIVE_PG_BIN:-$PWD/../pg/node_modules/@embedded-postgres/darwin-arm64/native/bin}"
 if [[ ! -s "$work/password" || ! -f "$work/data/PG_VERSION" || ! -f "$work/created" || ! -x "$pg/pg_ctl" ]]; then
  echo 'Configure a dedicated local ih2_company database first. See docs/evidence/company/README.md.'
  exit 1
 fi
 if ! "$pg/pg_ctl" -D "$work/data" status >/dev/null; then
  "$pg/pg_ctl" -D "$work/data" -l "$work/pg.log" -o "-h 127.0.0.1 -p 56378 -k /tmp" -w start
 fi
 IH2_DATABASE_URL="postgres://ih2:$(cat "$work/password")@127.0.0.1:56378/ih2_company"
 export IH2_DATABASE_URL
fi
export IH2_PORT=4297
unset IH2_PUBLIC_ORIGIN
echo 'Starting Ledgerwick. Leave this window open while playing. Press Control-C here to stop.'
node --experimental-strip-types server/company-host.ts &
server=$!
stop_town(){
 kill -TERM "$server" 2>/dev/null || true
 wait "$server" || true
 exit 0
}
trap stop_town INT TERM HUP
for ((i=0; i<80; i++)); do
 if ! kill -0 "$server" 2>/dev/null; then
  echo 'Could not start Ledgerwick. Check the server message above.'
  wait "$server"
  exit 1
 fi
 if ready; then
  show_game
  wait "$server"
  exit 0
 fi
 sleep 0.25
done
echo "The town is taking longer than usual. Open $url once the server reports it is ready."
wait "$server"
