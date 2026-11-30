#!/usr/bin/env bash
set -euo pipefail

repo=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
pg_bin=${IH2_NATIVE_PG_BIN:?Set IH2_NATIVE_PG_BIN to the PostgreSQL 16 bin directory}
client_bin=${IH2_NATIVE_PG_CLIENT_BIN:-"$pg_bin"}
createdb_bin=${IH2_NATIVE_CREATEDB:-createdb}
port=56371
if [[ $# -ne 0 ]]; then
  printf 'The runner takes no arguments. It executes the full test suite and database restart proof.\n' >&2
  exit 2
fi

command -v lsof >/dev/null
if lsof -nP -a -iTCP:"$port" -sTCP:LISTEN >/dev/null; then
  printf 'The native disposable database port is already in use. No fixtures were started.\n' >&2
  exit 1
fi
for tool in "$pg_bin/postgres" "$client_bin/pg_dump" "$client_bin/pg_restore"; do
  "$tool" --version | grep -Eq 'PostgreSQL\) 16\.'
done

cd -- "$repo"
evidence_root=${IH2_NATIVE_SERVER_OUTPUT:-"$repo/.local/native-server"}
mkdir -p -- "$evidence_root"
evidence=$(mktemp -d "$evidence_root/run.XXXXXX")
work=$(mktemp -d /tmp/ih2-new-db.XXXXXX)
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
  printf 'Database evidence saved in %s\n' "$evidence"
  exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

checkout=$(git rev-parse --verify HEAD)
tracked_clean=false
if git diff HEAD --quiet --; then tracked_clean=true; fi
printf '{"commit":"%s","trackedClean":%s}\n' "$checkout" "$tracked_clean" > "$evidence/checkout.json"
password=$(node -e "process.stdout.write(require('node:crypto').randomBytes(24).toString('hex'))")
(umask 077; printf '%s\n' "$password" > "$work/password")
"$pg_bin/initdb" -D "$data" -U ih2 --auth=scram-sha-256 --pwfile="$work/password" --no-locale > "$evidence/initdb.log" 2>&1
rm -- "$work/password"
"$pg_bin/pg_ctl" -D "$data" -l "$work/postgres.log" -o "-h 127.0.0.1 -p $port -k $work" -w start
PGPASSWORD="$password" "$createdb_bin" -h 127.0.0.1 -p "$port" -U ih2 ih2_test
base="postgres://ih2:$password@127.0.0.1:$port"
export IH2_TEST_DATABASE_URL="$base/ih2_test"
export IH2_HTTP_TEST_DATABASE_URL="$base/ih2_http_test"
export IH2_GLASSHOUSE_TEMP_DATA="$data"
export IH2_PG_BIN="$client_bin"
# The older candidate suites may otherwise prefer inherited connection settings.
unset IH2_PG_DOCKER IH2_PG_CONTAINER IH2_CAFE_PG_CONTAINER
unset IH2_CAFE_TEST_DATABASE_URL IH2_HOUSING_TEST_DATABASE_URL IH2_BROWSER_DATABASE_URL

node --experimental-strip-types tools/prepare-test-dbs.ts
npm test > "$evidence/tests.log" 2>&1 &
runner_pid=$!
result=0
wait "$runner_pid" || result=$?
runner_pid=''
tail -n 12 "$evidence/tests.log"
if [[ "$result" -eq 0 ]]; then
  node --experimental-strip-types tools/prove-database-restart.ts > "$evidence/restart.log" 2>&1 &
  runner_pid=$!
  wait "$runner_pid" || result=$?
  runner_pid=''
  if [[ "$result" -eq 0 ]]; then
    cp -- test-results/server/database-restart.json "$evidence/database-restart.json"
  fi
  tail -n 9 "$evidence/restart.log"
fi
exit "$result"
