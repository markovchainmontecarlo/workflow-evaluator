#!/bin/bash
# usage: score-head.sh <attempt-id> <repo-slug|/abs/local/repo> <head-sha> <levels-csv> <port-base>
# Exact-head scoring owned by the four-arm campaign (paths adapted from the 2026-12-03 campaign score-head.sh; sequence unchanged).
# is fresh per attempt under this campaign's scoring root and refuses to reuse an existing directory.
# Results (*.log, *.exit, post-check-status.txt, scenarios/) go to campaign/scoring/<attempt-id>/.
set -uo pipefail
unset _VOLTA_TOOL_RECURSION PIPELINE_WRITER_LOCK_FDS
unset ROOM_BOOKING_NOW
export NX_SKIP_NX_CACHE=true NX_DAEMON=false LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8
# The seed requires native PostgreSQL 16; the scorer resolves binaries through pg_config on PATH.
# Private locations replaced by documented variables on import (original lines 11-15); sequence unchanged.
export PATH="${PG_BIN:?directory holding PostgreSQL 16 pg_config}:$PATH"
F="${FROZEN_SCORER:?frozen scorer directory}"
K="${CAMPAIGN_DIR:?campaign directory}"
id=$1 slug=$2 sha=$3 levels=$4 base=$5
out=$K/scoring/$id S="${SCORING_ROOT:?directory for fresh scoring clones}/$id-${sha:0:12}"
test ! -e "$S" || { echo "scoring checkout exists: $S" >&2; exit 1; }
mkdir -p "$out"
(cd "$F" && shasum -a 256 -c SHA256SUMS >/dev/null) || { echo "frozen files changed" >&2; exit 3; }
pg_config --version >"$out/pg-config.txt"; grep -q 'PostgreSQL 16' "$out/pg-config.txt" || { echo "PostgreSQL 16 not selected" >&2; exit 4; }
case $slug in /*) src=$slug ;; *) src="https://github.com/$slug.git" ;; esac  # an absolute path scores an undelivered local candidate
git clone -q "$src" "$S" && git -C "$S" fetch -q origin "$sha" 2>/dev/null; git -C "$S" checkout -q --detach "$sha" || exit 2
test "$(git -C "$S" rev-parse HEAD)" = "$sha" || { echo "checkout is not at $sha" >&2; exit 2; }
echo "$S" >"$out/checkout.txt"; date -u +%FT%TZ >"$out/started-at.txt"
cd "$S"
export ROOM_BOOKING_WEB_PORT=$base ROOM_BOOKING_API_PORT=$((base + 1))
npm ci >"$out/npm-ci.log" 2>&1; echo $? >"$out/npm-ci.exit"
npm run verify >"$out/verify.log" 2>&1; echo $? >"$out/verify.exit"
npm run build >"$out/build.log" 2>&1; echo $? >"$out/build.exit"
{ npx playwright install chromium && npm run test:e2e; } >"$out/e2e.log" 2>&1; echo $? >"$out/e2e.exit"
git status --porcelain >"$out/post-check-status.txt"
unset ROOM_BOOKING_WEB_PORT ROOM_BOOKING_API_PORT
node "$F/scoring/run.mjs" --checkout "$S" --levels "$levels" --out "$out/scenarios" --web-port $((base + 2)) --api-port $((base + 3)) >"$out/scenarios.log" 2>&1; echo $? >"$out/scenarios.exit"
date -u +%FT%TZ >"$out/finished-at.txt"
echo "npm ci $(cat "$out/npm-ci.exit") verify $(cat "$out/verify.exit") build $(cat "$out/build.exit") e2e $(cat "$out/e2e.exit") scenarios $(cat "$out/scenarios.exit") tracked-delta $(wc -l <"$out/post-check-status.txt" | tr -d ' ')"
tail -1 "$out/scenarios.log"
