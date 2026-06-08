#!/usr/bin/env bash
# Smoke test cho check-ticket API
# Usage:
#   ./scripts/curl-check-ticket.sh
#   SUPABASE_URL=https://xxx.supabase.co SUPABASE_ANON_KEY=eyJ... ./scripts/curl-check-ticket.sh

set -euo pipefail

BASE_URL="${SUPABASE_URL:-http://127.0.0.1:54321}"
ANON_KEY="${SUPABASE_ANON_KEY:-}"

URL="${BASE_URL}/functions/v1/check-ticket"
BODY='{"province":"tp-hcm","date":"2026-06-06","ticket":"123456"}'

AUTH_HEADER=()
if [[ -n "$ANON_KEY" ]]; then
  AUTH_HEADER=(-H "Authorization: Bearer ${ANON_KEY}")
fi

echo "POST ${URL}"
curl -s -X POST "${URL}" \
  -H "Content-Type: application/json" \
  "${AUTH_HEADER[@]}" \
  -d "${BODY}" | (command -v jq >/dev/null && jq . || cat)

echo
