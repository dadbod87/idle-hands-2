#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/opt/libpq/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ -f .local/combat-paths.sh ]]; then source .local/combat-paths.sh; fi
pg="${IH2_NATIVE_PG_BIN:-}"
url='http://127.0.0.1:4396'
ready(){ [[ "$(curl --noproxy '*' -fsS --max-time 1 "$url/ready" 2>/dev/null)" == 'IH2 combat rehearsal' ]]; }
show(){
 local choice="${1:-}"
 if [[ "$choice" == '--check' ]]; then return; fi
 if [[ -z "$choice" ]]; then
  echo "1    Briar Hollow    Dodge the bear and counter with Space"
  echo "2    South Meadow    Step out of the ring and cast with 1, 2 or 3"
  echo "3    Pumpworks      Cross the bridge, sidestep and strike with Space or brace with Shift"
  read -rp 'Choose 1, 2 or 3 and press Return: ' choice
 fi
 case "$choice" in
  1) open "$url/bear";;
  2) open "$url/hart";;
  3) open "$url/hopper";;
  *) echo 'Choose 1, 2 or 3.'; return 1;;
 esac
}
if ready; then show "${1:-}"; exit 0; fi
if [[ ! -x "$pg/pg_ctl" || ! -f dist/index.html || ! -d node_modules ]]; then
 echo 'Prepare PostgreSQL 16 (IH2_NATIVE_PG_BIN), npm ci and npm run build first.';exit 1
fi
umask 077
work=$(mktemp -d /tmp/ih2-fight.XXXXXX)
host=''
cleanup(){
 if [[ -n "$host" ]]; then kill -TERM "$host" 2>/dev/null || true;wait "$host" || true; fi
 if [[ -s "$work/data/postmaster.pid" ]]; then "$pg/pg_ctl" -D "$work/data" -m fast -w stop; fi
 if [[ ! -s "$work/data/postmaster.pid" && "$work" == /tmp/ih2-fight.?????? ]]; then rm -rf -- "$work"; fi
}
trap cleanup EXIT
trap 'exit 0' INT TERM HUP
node -e 'console.log(require("node:crypto").randomBytes(24).toString("hex"))' > "$work/password"
"$pg/initdb" -D "$work/data" -U ih2 --auth=scram-sha-256 --pwfile="$work/password" --no-locale > "$work/init.log"
"$pg/pg_ctl" -D "$work/data" -l "$work/pg.log" -o "-h 127.0.0.1 -p 56382 -k $work" -w start
PGPASSWORD="$(cat "$work/password")" createdb -h 127.0.0.1 -p 56382 -U ih2 ih2_combat_rehearsal
export IH2_DATABASE_URL="postgres://ih2:$(cat "$work/password")@127.0.0.1:56382/ih2_combat_rehearsal"
export IH2_REHEARSAL_DATA="$work/data"
node --experimental-strip-types tools/combat-rehearsal.mjs &
host=$!
for ((i=0;i<100;i++)); do
 if ! kill -0 "$host" 2>/dev/null; then wait "$host";exit 1;fi
 if ready; then
  echo 'Practice only. Leave this window open. Control-C stops the town and clears practice progress.'
  show "${1:-}"
  if [[ "${1:-}" == '--check' ]]; then node tools/check-combat-rehearsal.mjs;exit;fi
  wait "$host";exit
 fi
 sleep .2
done
echo 'Practice did not start.';exit 1
