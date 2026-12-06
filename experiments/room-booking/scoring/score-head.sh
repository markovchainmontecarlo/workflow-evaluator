#!/bin/bash
# usage: score-head.sh <attempt-id> <repo-slug|/abs/local/repo> <head-sha> <levels-csv> <port-base>
#
# Exact-head scoring for the Application Foundation-based Room Booking experiment, adapted from the
# historical score-head.sh (sequence unchanged: npm ci -> verify -> build -> e2e -> git status -> scenarios,
# every exit retained). Untested and unvalidated.
#
# Required environment:
#   SCORING_ROOT  directory for fresh scoring clones; a clone directory is never reused
#   RESULTS_DIR   directory that receives <attempt-id>/ with *.log, *.exit, post-check-status.txt and scenarios/
#
# Host requirements: Node 22 and npm 12 (the foundation's packageManager), Docker with Compose, Git and
# network access for the clone. The repository end-to-end step uses the foundation's fixed local ports
# (4400, 4401, 4441, 5440, 5442, 8040, 1040), so run one scoring job at a time on a host where they are free.
# Scenario ports come from <port-base>: web base+2, API base+3, scorer PostgreSQL base+4.
set -uo pipefail
unset ROOM_BOOKING_NOW
export NX_SKIP_NX_CACHE=true NX_DAEMON=false LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8
HERE=$(cd "$(dirname "$0")" && pwd)
id=$1 slug=$2 sha=$3 levels=$4 base=$5
out="${RESULTS_DIR:?results directory}/$id" S="${SCORING_ROOT:?directory for fresh scoring clones}/$id-${sha:0:12}"
app_project="rbscore-app-$id-${sha:0:12}" scorer_project="rbscore-pg-$id-${sha:0:12}"
test ! -e "$S" || { echo "scoring checkout exists: $S" >&2; exit 1; }
mkdir -p "$out"
(cd "$HERE" && shasum -a 256 -c SHA256SUMS >/dev/null) || { echo "scorer files changed" >&2; exit 3; }
case $slug in /*) src=$slug ;; *) src="https://github.com/$slug.git" ;; esac  # an absolute path scores an undelivered local candidate
git clone -q "$src" "$S" && git -C "$S" fetch -q origin "$sha" 2>/dev/null; git -C "$S" checkout -q --detach "$sha" || exit 2
test "$(git -C "$S" rev-parse HEAD)" = "$sha" || { echo "checkout is not at $sha" >&2; exit 2; }
echo "$S" >"$out/checkout.txt"; date -u +%FT%TZ >"$out/started-at.txt"

stop_services() {
  (cd "$S" && docker compose -p "$app_project" down -v) >>"$out/services.log" 2>&1
  SCORER_PG_PORT=$((base + 4)) docker compose -f "$HERE/compose.yaml" -p "$scorer_project" down -v >>"$out/services.log" 2>&1
}
trap stop_services EXIT

cd "$S"
npm ci >"$out/npm-ci.log" 2>&1; echo $? >"$out/npm-ci.exit"
npm run verify >"$out/verify.log" 2>&1; echo $? >"$out/verify.exit"
npm run build >"$out/build.log" 2>&1; echo $? >"$out/build.exit"

# Repository end-to-end checks with the foundation's own local services (README "Start locally"),
# started under a Compose project owned by this scoring run.
{
  docker compose -p "$app_project" up -d --wait &&
  npm run identity:migrate &&
  docker compose -p "$app_project" exec -T postgres psql -U foundation -d postgres -v ON_ERROR_STOP=1 \
    -c "CREATE ROLE app LOGIN PASSWORD 'local-app-only'" -c "CREATE DATABASE app OWNER app" &&
  npm run db:migrate
} >"$out/services.log" 2>&1; echo $? >"$out/services.exit"
{ npx playwright install chromium && npm run test:e2e; } >"$out/e2e.log" 2>&1; echo $? >"$out/e2e.exit"
git status --porcelain >"$out/post-check-status.txt"
(cd "$S" && docker compose -p "$app_project" down -v) >>"$out/services.log" 2>&1

# Acceptance scenarios against a scorer-owned PostgreSQL server.
pg_port=$((base + 4))
SCORER_PG_PORT=$pg_port docker compose -f "$HERE/compose.yaml" -p "$scorer_project" up -d --wait >>"$out/services.log" 2>&1
node "$HERE/run.mjs" --checkout "$S" --levels "$levels" --out "$out/scenarios" \
  --admin-url "postgresql://scorer:local-scorer-only@127.0.0.1:$pg_port/postgres" \
  --web-port $((base + 2)) --api-port $((base + 3)) >"$out/scenarios.log" 2>&1; echo $? >"$out/scenarios.exit"
date -u +%FT%TZ >"$out/finished-at.txt"
echo "npm ci $(cat "$out/npm-ci.exit") verify $(cat "$out/verify.exit") build $(cat "$out/build.exit") services $(cat "$out/services.exit") e2e $(cat "$out/e2e.exit") scenarios $(cat "$out/scenarios.exit") tracked-delta $(wc -l <"$out/post-check-status.txt" | tr -d ' ')"
tail -1 "$out/scenarios.log"
