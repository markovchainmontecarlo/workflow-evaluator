# Frozen setup — four-arm Room Booking Levels 1–12 (written before the first dispatch)

Nothing below changes after the first dispatch. `manifest.json` carries the same facts in machine-readable form; `FROZEN.sha256` records this file's and the manifest's hashes, together with the time they were written.

## Shared inputs (SHA-256)

```
dd95ad7dd51bcb0775442a85e8c027764819d0311abe8b9792ebc744a274e90b  briefs/L01-L12.md        (assignment text, all arms; equals the 2026-12-03 campaign's brief)
6bc80c6383d5d31a7e8a13b771ec8bc023f4dc4771863507c2848caf95920bdc  briefs/GOAL-L01-L12.md   (tools/make-goal.py output; Goal Loop GOAL.md, bound in input.json goalSha256)
4ecff900e292b48b03a7ea33c2916fc87baddf40be3e3f83137b758cdc64c5e8  briefs/AUDIT.md          (scorer-alignment decisions; scorer side only)
08f42ca38da7f88f384014525a93551f97eada2712403e5025bafdbe07494c89  tools/make-goal.py
7d7419c2672afe8df684ea9e5e607b5269a7f9e360281b152ae26a6706c43bb1  tools/lb-city-local.sh   (pins adapted to Linear Build 7081a7e; Linear Build arm only)
046ab4d6783a34e7f8eef4952970808e6f7895ab95e56fcf3dbba70acf66af47  scorer/score-head.sh     (copied unchanged; campaign paths are adapted in scoring/, never semantics)
d5c2f58edcbe7e456609c472ce848c3f2d8b8e1c438ee2d53653de9c9a4ae7d8  frozen scorer SHA256SUMS (…/gas-city-vs-temporal-progressive-luna-20261119/evidence/frozen; shasum -c 54 OK)
75476fd55fa2150a1fcafb9f616a33e5f443a5f3f7ca13a9dcfa935952a6b412  ../launch/selection.json
```

Gas City request beads carry `briefs/L01-L12.md` verbatim (`cmp` equal: attempts/{lb,stockh,stockc}/bead-body.md). Goal Loop `GOAL.md` is the same brief nested under `## Requirements` by make-goal.py.

## Source and engine identities

| Item | Identity |
| --- | --- |
| Seed | `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3` "Room Booking baseline" — `main` of all four private repos `markovchainmontecarlo/rb4-20261204-{gl,lb,stockh,stockc}`, local and remote verified |
| Goal Loop | `c974865c70d81f4baa34072d42023bc66b1c2405` (local pinned candidate; `origin/main` is 405a3d4). Archive `sources/goal-loop-c974865.tar` sha256 fc1935b5…a441, run from extracted copy `<arms>/gl/runtime` (package-lock sha256 d3f7d1f5…bfca0) |
| Linear Build | `7081a7e8e05fae92822eff81d76879abe76bad59` (= origin/main). Archive `sources/linear-build-7081a7e.tar` sha256 511a0971…8fb4 |
| Upstream gascity-packs | `5bf643ca55bd20f080994cc31414ee4596015a0c`. Archive `sources/gascity-packs-5bf643c.tar` sha256 4fba0e51…7999 |
| Gas City engine | gc 1.5.1 (`/opt/homebrew/Cellar/gascity/1.5.1_1/bin/gc`, sha256 4bde89b0…f19df463; source tag v1.5.1 = 4f698fe2a7eefae49e545c5e38189f1b63fb9b39). `gc init` pins core and bd imports to gascity `2e643dc2eb5ff84d9853ecaa6961a87a8e4043ae` identically in all three Cities. bd 1.3.4 |
| Providers | Gas City arms: codex-cli 0.158.0 (`~/.volta/bin/codex`). Goal Loop: its pinned `@openai/codex` 0.160.1 via `@agentclientprotocol/codex-acp` 2.2.2. The provider binaries differ, as they did in the 2026-12-03 campaign; the model and effort are the same |
| Runtime | Node 22.22.3, PostgreSQL 16 (scoring), Temporal localhost:7233 namespace default (shared; not a campaign resource) |

## Arms

All arms: model `gpt-6-luna`, effort `high` on every role; the same seed, brief and delivery request; 24 h elapsed cutoff from dispatch; no interactive operation; no operator nudges or repairs.

| | A1 Goal Loop | A2 Linear Build | A3 Stock headless | A4 Stock configured |
| --- | --- | --- | --- | --- |
| Directory | `<arms>/gl` | `…/lb` | `…/stockh` | `…/stockc` |
| Workflow | Goal Loop plain loop (plan in HANDOFF.md) | build-basic from linear-build over City-local upstream copy | pristine upstream build-basic | pristine upstream build-basic |
| Pack source | n/a | City-local `gascity/` + `linear-build/` copies (local-copies.sha256: gascity 7fe7d920…, linear-build 8f9270a4…) made by tools/lb-city-local.sh | git `gascity-packs/tree/main/gascity` and `/gascity/roles` at `sha:5bf643c` (packs.lock); resolved cache copy diff-equal to the archive | same as A3 |
| interaction_mode | n/a | headless | **headless** (only override) | headless |
| drain_policy | n/a | same-session | separate (default) | same-session |
| review_mode | n/a | agent | agent (default) | agent |
| max_iterations | 40 work rounds | 10 | 10 (default) | 10 |
| push / open_pr | PR requested by brief; no workflow switch | true / true | **false / false (default)** | true / true |
| Implementation session cap | n/a | 1 (linear-build pack.toml patch) | none (upstream default; observe) | 1 via City `[[rigs.patches]] agent="implementation-worker" max_active_sessions=1` (native settings only) |
| Linear Build remedies | n/a | City-local work_query (implementation-worker, run-operator), launcher watcher, claim-wait fragment, request `work_dir`/`linear.baseline_sha`, root `gc.work_dir` binding, shared worktree `…/lb/wt` on `build/rb4-lb` | none | none |
| Goal Loop bounds | workRounds 40, turnTimeoutMs 7200000, assessAfterLastWork true, sessions {assess: continuing, work: fresh} | | | |
| GC_HOME / supervisor port | n/a | `…/lb/gc-home` / 8910 | `…/stockh/gc-home` / 8920 | `…/stockc/gc-home` / 8930 |
| App ports (provider env) | 4900/4901 (worker launchd env) | 4910/4911 | 4920/4921 | 4930/4931 |
| artifact_root | n/a | `campaign/attempts/lb/artifacts` | `campaign/attempts/stockh/artifacts` | `campaign/attempts/stockc/artifacts` |
| Request | `gl/workspace/GOAL.md` | bead pr-7xw | bead pr-44v | bead pr-oqn |

A3 is not "literal defaults": it differs from them in headless interaction plus the common provider, port and artifact bindings. A3 and A4 City configurations differ only in the app ports and the cap patch (diff of attempts/stock{h,c}/config/city.toml); their dispatch differs in `drain_policy`, `push` and `open_pr`.

## Common infrastructure bindings (not prompt changes)

- `~/.codex/config.toml`: `check_for_update_on_startup = false` added for the campaign (prior file saved as evidence/codex-config.before-campaign.toml); the four app checkouts and `lb/wt` are marked trusted (the parent `~/projects` was already trusted).
- Codex hook-review trust for Rig-root Gas City hooks (Linear Build SETUP "Create the City") is **not** performed: the Rig-root hooks files do not exist before the first Rig session, the dialog is interactive, and SETUP states it is unverified. Applied equally (not at all) to the three Gas City arms; any parked startup is recorded, not repaired.
- Per-arm `GC_HOME` and supervisor port isolate the three Cities from each other and from the user's supervisor (PID 887, port 8372).

## Scoring rules

As in the 2026-12-03 campaign (its FROZEN.md "Scoring rules" and "Clock policy", frozen-scorer CORRECTIONS.md and briefs/AUDIT.md): exact candidate commit, fresh clone, one build at a time, sequence npm ci → verify → build → playwright + test:e2e → git status → run.mjs, every exit retained; required checks with `ROOM_BOOKING_NOW` unset, scenarios at `2027-03-01T08:00:00Z`; scorer ports 4700 (positive control), 4720 (negative control), 4740/4760/4780/4800 for gl/lb/stockh/stockc. Publishing arms score the exact open PR head; A3 scores an agent-opened PR head if one exists, otherwise its exact local committed candidate, reported as undelivered.

## Cleanup registry

launchd: `com.gascity.supervisor.gc-home-43ed92d6` (lb), `com.gascity.supervisor.gc-home-eb86f185` (stockh), `com.gascity.supervisor.gc-home-456a5dda` (stockc) with plists in ~/Library/LaunchAgents; `com.rb4-20261204.gl.worker` (plist `gl/launchd`); `com.rb4-20261204.lb.watch` (plist `lb/launchd`); scoring jobs `com.rb4-20261204.score.*`. Cities: `GC_HOME=<arm>/gc-home gc stop` in each City. Ports 4900–4931, 8910/8920/8930, scorer 4700–4803. Codex config: remove `check_for_update_on_startup = false`. Not campaign resources: supervisor PID 887, Temporal 7233, prior-campaign previews on 4600/4601/4630/4631 and their databases, the coordinator job `local.openspec.room-booking-four-arm-20261204`.
