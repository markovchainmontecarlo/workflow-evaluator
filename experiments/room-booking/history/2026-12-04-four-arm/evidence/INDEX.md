# Evidence index — four-arm Room Booking Levels 1–12 campaign

Paths are relative to `campaign/` = `<campaign>` unless absolute. Contestant directories: `<arms>/{gl,lb,stockh,stockc}`. Report: `report/COMPARISON.md`, machine-readable `report/results.json`.

## Frozen setup (before dispatch)

| Record | What it establishes |
| --- | --- |
| `FROZEN.md`, `manifest.json`, `FROZEN.sha256` (18:46:58Z) | Arm identities, shared input hashes, effective settings, per-arm differences, ports, bounds, cleanup registry |
| `briefs/L01-L12.md` (sha256 dd95ad7d…) | The original written product criteria, checks and delivery request given to every arm |
| `briefs/GOAL-L01-L12.md`, `tools/make-goal.py` | Goal Loop's GOAL.md, generated from the same brief |
| `briefs/AUDIT.md` | Scorer-to-brief alignment decisions made before dispatch (scorer side only) |
| `sources/*.tar`, `sources/gascity-packs-5bf643c/` | Archived Goal Loop c974865, Linear Build 7081a7e and pristine upstream gascity-packs 5bf643c |
| `attempts/{lb,stockh,stockc}/config/`, `attempts/*/sling.json`, `bead-body.md` | Resolved City configuration, sling records, request bodies (cmp-equal to the brief) |
| `evidence/codex-config.before-campaign.toml` | ~/.codex/config.toml before campaign changes |

## Dispatch and execution

| Record | What it establishes |
| --- | --- |
| `attempts/*/dispatched-at.txt` | Dispatch times: gl 18:47:17Z, lb 18:47:17Z, stockh 18:47:31Z, stockc 18:47:48Z |
| `attempts/READINESS.md` | Substantive-start evidence for all four arms (18:53–19:00Z) |
| `attempts/observations.log` | Periodic native observations of all arms and remotes; intervention and terminal notes |
| Temporal workflow `rb4-20261204-gl`, run `01a24261-d30a-73d0-9653-b259bb9c7251` | A1 native history (`evidence/gl/raw/temporal-show.json`) |
| Gas City roots pr-19l (lb), pr-c1q (stockh), pr-xph (stockc); repaired rr-vd4 | Native bead molecules in each City's rig store |

## Per-arm terminal records

| Arm | Record |
| --- | --- |
| A1 Goal Loop | `evidence/gl/A1-terminal.md` + `raw/` (describe/show, PR #1 readback, git log, token totals) |
| A2 Linear Build | `evidence/lb/A2-terminal.md` + `raw/` (molecule table, review findings, missing-prompt analysis, watcher captures, token totals, session concurrency); `evidence/lb/A2-dirty-uncommitted.diff` |
| A3 Stock headless | `evidence/stockh/blocked-session-2219.txt`; `evidence/stockh/A3-hook-trust-intervention.md`; `evidence/stockh/A3-terminal.md` + `raw/` (molecule table, worktree table, ancestry matrix, token totals, concurrency) |
| A4 Stock configured | `evidence/stockc/A4-terminal.md` + `raw/`; `evidence/stockc/T8b-diagnosis.md` (stock source analysis) |
| Repaired follow-up | `attempts/stockc-repaired/{REPAIR.md,manifest.json,changes.diff,execution-corrected.json,codex-config.before-folder-trust.toml}`; terminal capture `evidence/stockc-repaired/raw/` (beads.json, root.json, pr1.json, workflow artifacts incl. review-report.md and publish-result.md) |

## Scores

| Record | What it establishes |
| --- | --- |
| `scoring/score-head.sh` | Exact-head scorer (paths adapted from the 2026-12-03 campaign; sequence unchanged); verifies frozen scorer SHA256SUMS each run |
| `scoring/jobs/batch1/` | launchd job for controls and A1 (run.sh, plist, per-run .out/.exit, cleanup) |
| `scoring/jobs/batch2/` | launchd job for A2 |
| `scoring/jobs/batch3/` | launchd job for the repaired follow-up PR head ff1c875 (separate) |
| `scoring/<id>/` for controls-positive, controls-negative, gl, lb, stockc-repaired | checkout.txt (clone path), per-check `*.log`/`*.exit`, `post-check-status.txt`, `scenarios.log`, `scenarios/` |
| `scoring/RESULTS.md` | Score table and failure-to-brief alignment |
| `<scoring-clones>/` | Fresh scoring clones (one per scored commit) |

## Interventions and disclosures

| Item | Record |
| --- | --- |
| A2 Linear Build setup remedies (root gc.work_dir, watcher) | FROZEN.md l.47, l.68; `evidence/lb/A2-terminal.md` |
| A3 unattributed hook trust (19:12Z → 23:30Z blocked) | `evidence/stockh/A3-hook-trust-intervention.md`; observations.log 2026-12-05T04:08:48Z |
| Repaired follow-up startup trust (attributed) | `attempts/stockc-repaired/REPAIR.md` l.9–11 |
| Unattributed hook trust for lb and stockc (by 20:53:51Z), stockh (23:06–23:30Z); undeclared bd.dog folder trust | `evidence/codex-hook-trust.md` (diff of `evidence/codex-config.before-campaign.toml`, `attempts/stockc-repaired/codex-config.before-folder-trust.toml` and live `~/.codex/config.toml`); 19:53Z dating in `<coordinator-workspace>/PLAN.md` 22:20Z note |
| stockc import repoint ~21:52Z | `attempts/stockc-repaired/REPAIR.md`, `city-pack.before.toml` |
| Pre-dispatch bd-init commits | lb 9e8529d, stockh 856eac0, stockc c4162a7 (git log in each arm's raw/) |
| A1 round-1 invalid-output | observations.log 19:58Z note; `evidence/gl/A1-terminal.md` |

## Cleanup

`evidence/cleanup/cleanup.log` lists each stopped campaign process, job, database and config entry, with readback; scoring job bootouts are in `scoring/jobs/batch{1,2,3}/cleanup.txt`. Moved supervisor plists: `evidence/cleanup/launchagents/`; Codex config before restore: `evidence/cleanup/codex-config.before-restore.toml`. Cleanup is complete; no campaign item is pending.
