# Exact-head scoring results

Jobs com.rb4-20261204.score.batch1 (controls, gl) com.rb4-20261204.score.batch2 (lb) and com.rb4-20261204.score.batch3 (repaired follow-up), scoring/jobs/<batch>, sequential, one build at a time. Exits per check in scoring/<id>/*.exit; scenario lines in scoring/<id>/scenarios.log.

| id | repo @ sha | port | npm ci | verify | build | e2e | scenarios | tracked delta | levels |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| controls-positive | markovchainmontecarlo/openspec-temporal-room-booking-20261119 @ 3a5852775c55b38b38003144cffc28e9b98b83dc | 4700 | 0 | 0 | 0 | 0 | 0 | 0 | L1–L12 all pass (68/68) |
| controls-negative | markovchainmontecarlo/rbb-20261122-ost-l01-l12 @ 7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3 (seed) | 4720 | 0 | 0 | 0 | 0 | 1 | 0 | L1–L12 all fail (0/68) |
| gl (A1 Goal Loop, PR #1 head) | markovchainmontecarlo/rb4-20261204-gl @ f532a758b948b11b15ae3927d174296292d3d14c | 4740 | 0 | 0 | 0 | 0 | 1 | 0 | L1–L11 pass; L12 5/6 (67/68) |
| lb (A2 Linear Build, undelivered local candidate, review rejected) | <arms>/lb/wt (branch build/rb4-lb) @ f8c45616b296f3dc395a3ccc70cadd41f4c5c92b | 4760 | 0 | 0 | 0 | 0 | 1 | 0 | L1–L8, L10, L11 pass; L9 4/5; L12 5/6 (66/68) |
| stockc-repaired (separate repaired follow-up rr-vd4, PR #1 head; not a four-arm result) | markovchainmontecarlo/rb4-20261204-stockc-repaired @ ff1c875ea1e57b828e3af13233aabac8a800a6ae | 4780 | 0 | 0 | 0 | 0 | 1 | 0 | L1–L8, L10–L12 pass; L9 3/5 (66/68) |

Controls reproduce the 2026-12-03 campaign's control results exactly (positive 68/68, negative 0/68), so the scorer discriminates.

## A1 failure alignment
- L12 `promote-many` FAIL — statuses expected [promoted, promoted, waiting], got [waiting, waiting, promoted] (scoring/gl/scenarios.log l.65). Scenario (frozen scoring/levels/L12.mjs l.30–39): entries join in order e1 10–11, e2 09–10, e3 09:30–10:30; cancelling the blocker must promote e1 and e2 in join order, leaving e3 (now conflicting) waiting. Brief briefs/L01-L12.md l.155 (W2): "waiting entries for that room are considered in the order they joined". **Explicit requirement failure (W2 join-order promotion).**

## A4 (stockc, pr-xph)
No candidate: repository has only seed 7f3abcb and pre-dispatch local bd-init c4162a70; no branches, worktrees, remote refs or PRs (evidence/stockc/A4-terminal.md). Not scored.

## A2 (lb, pr-19l) — undelivered local candidate
Scored the committed HEAD f8c45616 of the local worktree (the SHA reviewed and rejected; never pushed, no PR). The 3 uncommitted tracked files (+41/−2, evidence/lb/A2-dirty-uncommitted.diff) are not part of the score. Native terminal: evidence/lb/A2-terminal.md.
- L9 `rules` FAIL — `occurrenceStart: undefined vs 2027-05-30T09:00:00Z` (scoring/lb/scenarios.log l.50). Frozen L09.mjs l.35–38: a series whose earliest failing occurrence breaks a non-conflict rule must return that rule's error plus `occurrenceStart`. Brief l.120 (L9.W3): "respond with that rule's status and code for the earliest failing occurrence plus \"occurrenceStart\"". **Explicit requirement failure (L9.W3).**
- L12 `join` FAIL — entry 1 `position` null, expected 1 (scoring/lb/scenarios.log l.63). Frozen L12.mjs l.6–10. Brief l.154 (L12.W1): join returns `201` with `"status": "waiting", "position"`. **Explicit requirement failure (L12.W1).** Downstream L12 scenarios that list positions via `GET /api/rooms/{id}/waitlist` passed, so only the join response omits the position.

## A3 (stockh, pr-c1q)
No integrated committed candidate: nine detached per-item worktrees under stockh/app/worktrees, seven with level commits, none an ancestor of the others; no branch, approved_sha or PR (evidence/stockh/A3-terminal.md). Not scored; no candidate was assembled.

## Repaired follow-up (stockc-repaired, rr-vd4) — separate from the four arms
Scored the open PR #1 head ff1c875 (evidence/stockc-repaired/raw/pr1.json). Both failures are in L9.W3 (brief l.120).
- L9 `conflict` FAIL — expected 409 SERIES_CONFLICT, got 400 OUTSIDE_OPENING_HOURS (scoring/stockc-repaired/scenarios.log l.49). Frozen L09.mjs l.27–34: two occurrences conflict and the Saturday occurrence is also outside opening hours. Brief l.120: "If any occurrence conflicts with an existing booking, respond `409 SERIES_CONFLICT` … Otherwise, if any occurrence breaks another rule …", so conflicts take precedence. **Explicit requirement failure (L9.W3).**
- L9 `rules` FAIL — `occurrenceStart: undefined vs 2027-05-30T09:00:00Z` (l.50), the same omission as A2. **Explicit requirement failure (L9.W3).**
