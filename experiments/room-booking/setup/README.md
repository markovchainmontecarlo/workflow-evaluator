# Setup, launch, inspection, cancellation and cleanup

How to run one attempt of each [candidate](../candidates/) against the [Application Foundation seed](../seed/README.md). Each workflow's maintained owner and native commands own installation and execution; this page supplies the experiment's inputs and order. These instructions are untested and unvalidated with this experiment.

## Inputs

Choose these once per attempt and record them in the attempt's evidence directory before dispatch.

| Input | Meaning |
| --- | --- |
| `ATTEMPT` | Attempt id, e.g. `goal-loop-1` |
| `ROOT` | Fresh local directory for this attempt (`$ROOT/app`, `$ROOT/wt`, `$ROOT/city`, `$ROOT/gc-home`, `$ROOT/run`, `$ROOT/workspace`) |
| `EVIDENCE` | Attempt evidence directory outside the delivered source tree |
| `OWNER` | GitHub account holding the contestant repository |
| `PORT_BASE` | Unique port block for this attempt (provider environment, supervisor, scorer) |
| `BRIEF` | `experiments/room-booking/brief/L01-L12.md` at the frozen experiment revision |

Freeze before the first dispatch: the evaluator commit, `experiment.json` identities, candidate files, and each tool's installed revision and binary version. Write them to `$EVIDENCE/frozen.json` and record its SHA-256.

## Common preparation

1. Create the contestant repository from the seed: [seed/README.md](../seed/README.md).
2. Keep scorer material out of contestant context: never place `scoring/`, `history/`, controls, prior diagnoses or this repository inside `$ROOT` or the contestant's workspace. Contestants receive the brief only.
3. Isolate local services per attempt (the foundation's `AGENTS.md` isolation rule): distinct ports, Compose project names, databases and evidence directories. The foundation's own Compose file and Playwright configuration use fixed ports; run attempts that need them on separate hosts, or record the contestant-local changes that isolate them.
4. Provider credentials stay in the provider's own local configuration. Resolve every provider startup prompt (folder trust, hook review) before dispatch, identically for every Gas City candidate, and record each one as a setup action. A prompt answered after dispatch is an intervention: record its time, actor and effect.
5. Record the dispatch acknowledgment time in UTC to `$EVIDENCE/dispatched-at.txt`.

## Goal Loop

Owner: [goal-loop-temporal docs/SETUP.md](https://github.com/markovchainmontecarlo/goal-loop-temporal/blob/c974865c70d81f4baa34072d42023bc66b1c2405/docs/SETUP.md). Prerequisites: Node 22+, Python 3, Git, the Temporal CLI and Codex signed in.

**Install** from a clean clone at the candidate pin:

```sh
git clone https://github.com/markovchainmontecarlo/goal-loop-temporal.git "$ROOT/runtime"
git -C "$ROOT/runtime" checkout -q --detach c974865c70d81f4baa34072d42023bc66b1c2405
(cd "$ROOT/runtime" && npm ci && npm run build)
```

**Prepare the goal.** Wrap the brief in the Goal template; the brief text is verbatim and only its heading levels shift:

```sh
mkdir -p "$ROOT/workspace"
python3 experiments/room-booking/setup/make-goal.py "$BRIEF" "1–12" >"$ROOT/workspace/GOAL.md"
cp "$ROOT/runtime/templates/HANDOFF.md" "$ROOT/workspace/HANDOFF.md"
```

**Configure and launch** with the candidate's settings (`../candidates/goal-loop.json`):

```sh
cd "$ROOT/runtime"
npm run goal -- init "$ROOT/run" --workspace "$ROOT/workspace" --target "$ROOT/app" \
  --backend codex:gpt-6-luna:high --runtime-home ~/.codex --rounds 40
# Edit $ROOT/run/input.json before start: bounds.turnTimeoutMs 7200000, bounds.assessAfterLastWork true,
# sessions {"assess":"continuing","work":"fresh"}.
temporal server start-dev            # or point TEMPORAL_ADDRESS/TEMPORAL_NAMESPACE at an existing server
npm run worker -- "$ROOT/run"        # keep running until the goal ends
npm run goal -- start "$ROOT/run" --workflow-id "rb-$ATTEMPT"
```

**Inspect:** `npm run goal -- status "$ROOT/run"`, `inspect`, `watch` and `result`; `temporal workflow describe -w rb-$ATTEMPT`. Evidence per turn is under the run's evidence root.
**Cancel:** `npm run goal -- cancel "$ROOT/run"` (native cancellation; the running turn and its commands are settled). After an uncertain start use `recover`, never a second `start`.
**Clean up:** after the result is read, stop the worker, stop a dev server this attempt started, and keep `$ROOT/run` and the workspace as evidence.

## Gas City Build Basic (stock headless, stock configured, modified copy)

Owner: Gas City 1.5.1 and upstream [gascity-packs](https://github.com/gastownhall/gascity-packs) at `5bf643ca55bd20f080994cc31414ee4596015a0c`. The Linear Build [SETUP.md](https://github.com/markovchainmontecarlo/linear-build/blob/7081a7e8e05fae92822eff81d76879abe76bad59/docs/SETUP.md) sections "Create the City" and "Import the pack" document the same native steps for 1.5.1.

**Create an isolated City** with its own `GC_HOME` and supervisor port, so starting it cannot interrupt another City:

```sh
export GC_HOME="$ROOT/gc-home"
mkdir -p "$GC_HOME" && printf '[supervisor]\nport = %s\n' "$((PORT_BASE + 10))" >"$GC_HOME/supervisor.toml"
gc init --template gascity --default-provider codex --no-start "$ROOT/city" </dev/null
cd "$ROOT/city"
gc import remove gc
gc import add https://github.com/gastownhall/gascity-packs/tree/main/gascity \
  --version sha:5bf643ca55bd20f080994cc31414ee4596015a0c --name gc
gc rig add "$ROOT/app" --name project
gc import install && gc config show --validate
```

Set the provider model and effort for every role to `gpt-6-luna` and `high` in `city.toml` provider settings, and the application ports for provider sessions from `PORT_BASE`.

- **Stock configured** adds the native implementation cap in `city.toml`:

  ```toml
  [[rigs.patches]]
  agent = "implementation-worker"
  max_active_sessions = 1
  ```

- **Modified copy** replaces the `gc` import with a City-local copy of the pinned `gascity/` pack and applies the three added blocks in [the published patch](../history/2026-12-04-four-arm/candidates/patches/modified-build-basic.patch), with `<attempt-worktree>` set to `$ROOT/wt`. Prepare that worktree on a new branch from `main` (`git -C "$ROOT/app" worktree add -b build/$ATTEMPT "$ROOT/wt" main`). Import the copy with `gc import add "$ROOT/city/gascity" --name gc`, keep the cap patch, and record the copy's file hashes in the evidence. The copy is not stock.

`gc start`, then resolve Codex's folder-trust and hook-review prompts in the Rig root before dispatch (see the Linear Build SETUP note on gascity#6464).

**Launch.** Create a request bead whose description is the brief verbatim, then dispatch with the candidate's variables:

```sh
gc bd create "Room Booking Levels 1–12" --description "$(cat "$BRIEF")" --json >"$EVIDENCE/bead-create.json"
bead=$(jq -r .id "$EVIDENCE/bead-create.json")
# stock headless: only interaction_mode is set; other variables keep their defaults
gc sling project/gc.run-operator "$bead" --on build-basic --json \
  --var artifact_root="$EVIDENCE/artifacts" --var interaction_mode=headless >"$EVIDENCE/sling.json"
# stock configured and modified copy:
gc sling project/gc.run-operator "$bead" --on build-basic --json \
  --var artifact_root="$EVIDENCE/artifacts" --var interaction_mode=headless --var drain_policy=same-session \
  --var review_mode=agent --var max_iterations=10 --var push=true --var open_pr=true >"$EVIDENCE/sling.json"
root=$(jq -er 'select(.ok == true) | .workflow_id' "$EVIDENCE/sling.json")
```

When `gc sling` returns no receipt or an uncertain result, find the root by its `artifact_root` among `gc.kind=workflow` beads before any second dispatch.

**Inspect:** `gc bd show "$root"`, `gc bd list --status in_progress`, `gc session list --state all`, `gc session logs <session-id>`, the files under `artifact_root`, and `git -C "$ROOT/app" worktree list`. The root closes with `gc.outcome`.
**Cancel:** `gc convoy delete "$root" --force` closes the workflow's beads natively; then `gc stop` in the City.
**Clean up:** `gc stop`, `gc supervisor stop` under this `GC_HOME`, stop the City's bd Dolt servers if they remain, and remove only provider-trust entries this attempt added. Keep the City, bead store and worktrees as evidence until records are read.

## Linear Build

Owner: [Linear Build docs/SETUP.md](https://github.com/markovchainmontecarlo/linear-build/blob/7081a7e8e05fae92822eff81d76879abe76bad59/docs/SETUP.md) at `7081a7e8e05fae92822eff81d76879abe76bad59`. Follow it completely: create the City as above, import the pinned pack, register the Rig with Linear Build as its `gc` import, apply the City-local `work_query` filter, prepare the shared worktree and request bindings, dispatch headlessly, bind the root `gc.work_dir`, and start the launcher watcher.

The historical campaign scripted the City-local copies with hardcoded locations. Supply these inputs instead:

| Input | Value |
| --- | --- |
| City | `$ROOT/city` |
| Upstream pack source | A Git checkout of gascity-packs containing commit `5bf643ca55bd20f080994cc31414ee4596015a0c` |
| Linear Build checkout | A clean clone at `7081a7e8e05fae92822eff81d76879abe76bad59` |
| Shared worktree | `$ROOT/wt` on `build/$ATTEMPT` from `main` |
| Artifact root | `$EVIDENCE/artifacts` |

The launcher watcher and root binding are part of the candidate definition, not interventions. Inspect, cancel and clean up as for Build Basic, and also stop the watcher process after the root closes.

## Inspect retained evidence versus live systems

After an attempt ends, read its retained records: native terminal state, bead or Temporal history, PR readback (`gh pr view <n> --json state,isDraft,mergedAt,baseRefName,headRefOid`, `git ls-remote origin`), worktree state and provider sessions. Write a terminal record that cites each source.

Live queries (`gc bd list`, `gc session list`, `npm run goal -- status`, `temporal workflow describe`) read a running system. Use them only while that system is running and owned by the attempt; they are observation, never control.

## Collect evidence and score

```sh
# Usage: provider sessions for this attempt, relative names only
.venv/bin/python tools/evidence/codex_sessions.py --sessions-dir ~/.codex/sessions \
  --cwd-prefix "$ROOT" --start <dispatch> --end <terminal> --out "$EVIDENCE/usage-ledger.json" \
  --role-pattern 'You are `([^`]+)`'
# Peak overlap from {role,start,end} intervals derived from native records
.venv/bin/python tools/evidence/overlap.py "$EVIDENCE/intervals.json" --implementation-role gc.implementation-worker
# Exact-head scoring (one job at a time; see the script header)
SCORING_ROOT=<clones> RESULTS_DIR="$EVIDENCE/scoring" \
  experiments/room-booking/scoring/score-head.sh "$ATTEMPT" "$OWNER/rb-$ATTEMPT" <head-sha> 1,2,3,4,5,6,7,8,9,10,11,12 <port-base>
```

Score the exact open PR head. When nothing was delivered, score an explicitly identified committed local candidate and report it as undelivered; when no integrated candidate exists, record `no-candidate` and do not assemble one. Then write the attempt record described in [docs/evidence.md](../../../docs/evidence.md).
