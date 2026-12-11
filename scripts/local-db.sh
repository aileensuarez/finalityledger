#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
pg_bin="${PG_BIN:-/Library/PostgreSQL/19/bin}"
if [ ! -x "$pg_bin/initdb" ]; then echo 'Set PG_BIN to your installed PostgreSQL bin directory.'; exit 1; fi
pg_socket="${TMPDIR:-/tmp}/fl-pg-$(id -u)"
mkdir -p .local "$pg_socket"
chmod 700 .local "$pg_socket"
if [ ! -f .local/postgres/PG_VERSION ]; then
  if [ -f .env ]; then echo 'Existing .env found; configure your database manually to preserve it.'; exit 1; fi
  node -e "require('fs').writeFileSync('.local/db-password',require('crypto').randomBytes(24).toString('hex'),{mode:0o600})"
  "$pg_bin/initdb" -D .local/postgres -U finalityledger --auth-local=trust --auth-host=scram-sha-256 --pwfile=.local/db-password -E UTF8 --no-locale > .local/initdb.log
fi
if ! "$pg_bin/pg_ctl" -D .local/postgres status >/dev/null 2>&1; then
  "$pg_bin/pg_ctl" -D .local/postgres -l .local/postgres.log -o "-p 55439 -h 127.0.0.1 -k $pg_socket" start
fi
if [ ! -f .env ]; then
  export PGPASSWORD="$(cat .local/db-password)"
  "$pg_bin/createdb" -h 127.0.0.1 -p 55439 -U finalityledger finalityledger
  umask 077
  printf 'DATABASE_URL=postgres://finalityledger:%s@127.0.0.1:55439/finalityledger\nSITE_URL=http://localhost:5193\nINDEXABLE=false\n' "$PGPASSWORD" > .env
  unset PGPASSWORD
fi
echo 'Local PostgreSQL ready on loopback port 55439. Credentials remain in ignored .env.'
