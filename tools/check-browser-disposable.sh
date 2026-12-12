#!/usr/bin/env bash
set -euo pipefail

repo=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
pg_bin=${IH2_NATIVE_PG_BIN:?Set IH2_NATIVE_PG_BIN to the PostgreSQL 16 bin directory}
createdb_bin=${IH2_NATIVE_CREATEDB:-createdb}
port=56373
selection=${1:-all}
case "$selection" in
  all) shards=(1 2 3) ;;
  1|2|3) shards=("$selection") ;;
  focus)
    file=${2:-}
    if [[ $# -lt 2 || $# -gt 3 || ! "$file" =~ ^tests/[a-z0-9-]+\.spec\.ts$ || ! -f "$repo/$file" ]]; then
      printf 'Pass focus, one exact browser spec path and an optional test-title fragment.\n' >&2
      exit 2
    fi
    focus_args=("${@:2}")
    ;;
  *) printf 'Choose all, a browser shard number from 1 to 3, or focus.\n' >&2; exit 2 ;;
esac
if [[ "$selection" != focus && $# -gt 1 ]]; then
  printf 'Pass only all or a shard number for a complete suite.\n' >&2
  exit 2
fi

command -v lsof >/dev/null
if lsof -nP -a -iTCP:"$port",4196,4197,4198,4199,4207,4208,4230,4231,4232,4251 -sTCP:LISTEN >/dev/null; then
  printf 'A disposable fixture port is already in use. Browser fixtures were skipped.\n' >&2
  exit 1
fi
"$pg_bin/postgres" --version | grep -Eq 'PostgreSQL\) 16\.'

cd -- "$repo"
evidence_root=${IH2_NATIVE_BROWSER_OUTPUT:-"$repo/.local/native-browser"}
mkdir -p -- "$evidence_root"
evidence=$(mktemp -d "$evidence_root/run.XXXXXX")
checkout=$(git rev-parse --verify HEAD)
tracked_clean=false
if git diff HEAD --quiet --; then tracked_clean=true; fi
printf '{"commit":"%s","trackedClean":%s}\n' "$checkout" "$tracked_clean" > "$evidence/checkout.json"
work=$(mktemp -d /tmp/ih2-browser-db.XXXXXX)
data="$work/data"
runner_pid=''
cleanup() {
  local result=$?
  trap - EXIT
  if [[ -n "$runner_pid" ]]; then
    kill -TERM "$runner_pid" 2>/dev/null || true
    wait "$runner_pid" || true
  fi
  if [[ -s "$data/postmaster.pid" ]] && ! "$pg_bin/pg_ctl" -D "$data" -m fast -w stop; then
    result=1
  fi
  if [[ ! -s "$data/postmaster.pid" ]]; then
    if [[ -f "$work/postgres.log" ]]; then cp -- "$work/postgres.log" "$evidence/postgres.log"; fi
    rm -rf -- "$work"
  fi
  printf 'Browser evidence saved in %s\n' "$evidence"
  exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

password=$(node -e "process.stdout.write(require('node:crypto').randomBytes(24).toString('hex'))")
(umask 077; printf '%s\n' "$password" > "$work/password")
"$pg_bin/initdb" -D "$data" -U ih2 --auth=scram-sha-256 --pwfile="$work/password" --no-locale > "$evidence/initdb.log" 2>&1
rm -- "$work/password"
"$pg_bin/pg_ctl" -D "$data" -l "$work/postgres.log" -o "-h 127.0.0.1 -p $port -k $work" -w start
PGPASSWORD="$password" "$createdb_bin" -h 127.0.0.1 -p "$port" -U ih2 ih2_test
base="postgres://ih2:$password@127.0.0.1:$port"
IH2_TEST_DATABASE_URL="$base/ih2_test" node --experimental-strip-types tools/prepare-test-dbs.ts
export IH2_BROWSER_DATABASE_URL="$base/ih2_browser"
export IH2_NEIGHBORHOOD_BROWSER_DATABASE_URL="$IH2_BROWSER_DATABASE_URL"
export IH2_BROWSER_NATIVE_DATA="$data"
unset IH2_HOUSING_REVIEW

npm run build
result=0
if [[ "$selection" == focus ]]; then
  printf 'Running focused browser checks in %s\n' "$file"
  IH2_NATIVE_BROWSER_CASES="$evidence/shard-focus" PLAYWRIGHT_JSON_OUTPUT_FILE="$evidence/focus.json" \
    node tools/run-browser-shard.mjs focus "${focus_args[@]}" >"$evidence/focus.log" 2>&1 &
  runner_pid=$!
  wait "$runner_pid" || result=$?
  runner_pid=''
  tail -n 8 "$evidence/focus.log"
  exit "$result"
fi

for shard in "${shards[@]}"; do
  printf 'Running complete browser shard %s\n' "$shard"
  IH2_NATIVE_BROWSER_CASES="$evidence/shard-$shard" PLAYWRIGHT_JSON_OUTPUT_FILE="$evidence/shard-$shard.json" \
    node tools/run-browser-shard.mjs "$shard" --reporter=json >"$evidence/shard-$shard.log" 2>&1 &
  runner_pid=$!
  if ! wait "$runner_pid"; then
    result=1
  fi
  runner_pid=''
  tail -n 4 "$evidence/shard-$shard.log"
done
exit "$result"
