#!/usr/bin/env bash
set -euo pipefail

name="legal-acceptance-${GITHUB_RUN_ID:-local}-$$"
cleanup() { docker rm -f "$name" >/dev/null 2>&1 || true; }
trap cleanup EXIT

docker run --detach --name "$name" \
  -e POSTGRES_PASSWORD=example-test-only postgres:16 >/dev/null

for i in $(seq 1 45); do
  if docker exec "$name" pg_isready -U postgres >/dev/null 2>&1; then break; fi
  sleep 1
done
docker exec "$name" pg_isready -U postgres

docker cp tests/legal/registration-receipts.sql "$name":/tmp/init.sql
docker cp supabase/migrations/20261130120000_registration_legal_receipts.sql "$name":/tmp/migrate.sql
docker cp tests/legal/registration-receipts.assert.sql "$name":/tmp/check.sql

docker exec "$name" psql -U postgres -v ON_ERROR_STOP=1 -f /tmp/init.sql
docker exec "$name" psql -U postgres -v ON_ERROR_STOP=1 -f /tmp/migrate.sql
docker exec "$name" psql -U postgres -v ON_ERROR_STOP=1 -f /tmp/check.sql
