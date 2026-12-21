#!/usr/bin/env bash
# Isolate both browser passes on a fresh cluster. No access to regular town saves.
set -euo pipefail
cd "$(dirname "$0")/.."
pg=${IH2_NATIVE_PG_BIN:?Set IH2_NATIVE_PG_BIN to PostgreSQL 16 binaries}
createdb=${IH2_NATIVE_CREATEDB:-createdb}
umask 077
host=''
demo=''
if [[ "${1:-}" == '--play-quay' ]]; then
 demo=${2:-fork}
 case "$demo" in
  fork|first|fair|return|bench|town|friends|home|check) ;;
  *) echo "Choose fork, first, fair, return, bench, town, friends, home or check."; exit 2 ;;
 esac
 if command -v lsof >/dev/null && lsof -n -iTCP:56379 -iTCP:4298 -sTCP:LISTEN >/dev/null; then
  echo "Close the current Quay playtest first. Ports 4298 and 56379 must both be free."
  exit 1
 fi
fi
work=$(mktemp -d /tmp/ih2-company.XXXXXX)
stop_host() {
 if [[ -n "$host" ]]; then
  kill -TERM "$host" 2>/dev/null || true
  wait "$host" || true
  host=''
 fi
}
finish() {
 stop_host
 if [[ -s "$work/data/postmaster.pid" ]]; then "$pg/pg_ctl" -D "$work/data" -m fast -w stop; fi
 if [[ -n "$demo" && "$work" =~ ^/tmp/ih2-company\.[a-zA-Z0-9]+$ && ! -e "$work/data/postmaster.pid" ]]; then
  rm -rf -- "$work"
 fi
}
trap finish EXIT
if [[ -n "$demo" ]]; then
 trap 'exit 130' INT
 trap 'exit 143' TERM HUP
fi
secret() { node -e 'console.log(require("node:crypto").randomBytes(24).toString("hex"))'; }
secret > "$work/password"
"$pg/initdb" -D "$work/data" -U ih2 --auth=scram-sha-256 --pwfile="$work/password" --no-locale > "$work/init.log"
"$pg/pg_ctl" -D "$work/data" -l "$work/pg.log" -o "-h 127.0.0.1 -p 56379 -k $work" -w start
PGPASSWORD="$(cat "$work/password")" "$createdb" -h 127.0.0.1 -p 56379 -U ih2 ih2_company_test
export IH2_DATABASE_URL="postgres://ih2:$(cat "$work/password")@127.0.0.1:56379/ih2_company_test"
export IH2_PORT=4298
unset IH2_PUBLIC_ORIGIN
IH2_INVITE=$(secret)
IH2_TEST_PASSWORD=$(secret)
export IH2_INVITE IH2_TEST_PASSWORD
if [[ "${1:-}" == '--upgrade-dec21' ]]; then
 if [[ $# != 4 ]]; then echo 'Supply the three clean checkout directories in old, quay and lamp order.'; exit 2; fi
 node --experimental-strip-types tools/check-december-upgrade.mjs old "$work" "$2"
 "$pg/pg_ctl" -D "$work/data" -l "$work/pg.log" -m fast -w restart
 node --experimental-strip-types tools/check-december-upgrade.mjs quay "$work" "$3"
 "$pg/pg_ctl" -D "$work/data" -l "$work/pg.log" -m fast -w restart
 node --experimental-strip-types tools/check-december-upgrade.mjs lamp "$work" "$4"
 exit 0
fi
if [[ "${1:-}" == '--bridge' ]]; then
 node --experimental-strip-types tools/check-company-bridge.mjs
 exit 0
fi
start_host() {
 node --experimental-strip-types server/company-host.ts > "$work/host.log" 2>&1 &
 host=$!
 for i in {1..100}; do
  if ! kill -0 "$host" 2>/dev/null; then cat "$work/host.log"; exit 1; fi
  if grep -q 'Company town ready' "$work/host.log"; then return; fi
  sleep .15
 done
 exit 1
}
if [[ "${1:-}" == '--quay-first' || "$demo" == first ]]; then
 start_host
 echo "Fresh town · All projects closed. No points, materials or progress supplied."
 node --experimental-strip-types tools/check-new-neighbor.mjs "${demo:-check}"
 exit 0
fi
if [[ "${1:-}" == '--quay-fair' || "$demo" == fair || "$demo" == check ]]; then
 export IH2_QUAY_FAIR=1
 export IH2_QUAY_WIDTH=667
fi
if [[ -n "$demo" ]]; then
 node --experimental-strip-types tools/check-company-quay.mjs --seed
 start_host
 echo "Bellwether Quay · Temporary town · Progress clears when the windows close."
 echo "The bridge is open. The bench has a prior tutorial craft. All new work uses real time."
 node --experimental-strip-types tools/check-company-quay.mjs --play "$demo"
 exit 0
fi
if [[ "${1:-}" == '--quay-recovery' ]]; then
 node --experimental-strip-types tools/check-company-quay.mjs --seed
 start_host
 node --experimental-strip-types tools/check-quay-recovery.mjs interrupt "$work"
 stop_host
 before=$(head -1 "$work/data/postmaster.pid")
 "$pg/pg_ctl" -D "$work/data" -l "$work/pg.log" -m fast -w restart
 [[ $(head -1 "$work/data/postmaster.pid") != "$before" ]]
 start_host
 node --experimental-strip-types tools/check-quay-recovery.mjs return "$work"
 exit 0
fi
if [[ "${1:-}" == '--quay-crowd' ]]; then
 node --experimental-strip-types tools/check-company-quay.mjs --seed --crowd
 start_host
 node --experimental-strip-types tools/check-company-quay.mjs --crowd
 exit 0
fi
if [[ "${1:-}" == '--quay' || "${1:-}" == '--quay-fair' ]]; then
 node --experimental-strip-types tools/check-company-quay.mjs --seed
 start_host
 node --experimental-strip-types tools/check-company-quay.mjs
 exit 0
fi
if [[ "${1:-}" == '--path' ]]; then
 node --experimental-strip-types tools/check-drowned-path.mjs --seed
 start_host
 node --experimental-strip-types tools/check-drowned-path.mjs
 exit 0
fi
start_host
node --experimental-strip-types tools/check-company.mjs
stop_host
start_host
if [[ "${1:-}" == '--storm' ]]; then
 node --experimental-strip-types tools/check-company-storm.mjs
 stop_host
 start_host
 node --experimental-strip-types tools/check-company-storm.mjs --return
 exit 0
fi
node --experimental-strip-types tools/check-company-story.mjs
node --experimental-strip-types tools/check-company.mjs --return
node --experimental-strip-types tools/check-company-wick.mjs
node --experimental-strip-types tools/check-company-lesson.mjs
node --experimental-strip-types tools/check-company-mill.mjs
node --experimental-strip-types tools/check-company-voice.mjs
