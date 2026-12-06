# Coordinating a trial with public Goal Loop

A trial can be coordinated by an agent running in public [Goal Loop](https://github.com/markovchainmontecarlo/goal-loop-temporal) at revision `826fc98ed34374246db7c6a87b458fe29597c5c5`. The coordinator prepares attempts, dispatches each candidate through its own native system, collects evidence with `tools/evidence/`, scores with `scoring/score-head.sh` and writes records. It is never a contestant. When Goal Loop is also a candidate, the coordinator and contestant runs use separate run directories, workspaces, Workflow ids and checkouts.

`GOAL.md` and `HANDOFF.md` here follow the Goal Loop templates at that revision. Copy them into a coordinator workspace outside this repository and outside every contestant directory, adjust the candidate list in `HANDOFF.md`, then:

```sh
git clone https://github.com/markovchainmontecarlo/goal-loop-temporal.git <coordinator-root>/runtime
git -C <coordinator-root>/runtime checkout -q --detach 826fc98ed34374246db7c6a87b458fe29597c5c5
cd <coordinator-root>/runtime && npm ci && npm run build
npm run goal -- init <coordinator-root>/run --workspace <coordinator-root>/workspace \
  --target <workflow-evaluator checkout> --backend <agent:model:effort> --rounds <n>
temporal server start-dev            # or an existing server
npm run worker -- <coordinator-root>/run
npm run goal -- start <coordinator-root>/run --workflow-id rb-coordinator-<date>
```

Use `status`, `inspect`, `watch`, `result`, `message` and `cancel` from Goal Loop's [SETUP.md](https://github.com/markovchainmontecarlo/goal-loop-temporal/blob/826fc98ed34374246db7c6a87b458fe29597c5c5/docs/SETUP.md). Run a clean clone: a local development checkout can carry uncommitted changes.

## What this setup does not use

- **No reviewed preparation stage.** Public Goal Loop keeps the plan in `HANDOFF.md`; the assessor writes and updates it there. There is no separately reviewed plan before work starts. The `--planning` option designates a plan location but adds no review.
- **No personal skills or private runtimes.** The coordinator needs only this repository, the public Goal Loop revision, each candidate's public owner and the provider CLI. Repository-local skills under `.agents/skills/` describe the procedures.

## Keeping scorer material out of contestant context

The coordinator's target is this repository, which contains the scorer and history. Contestant repositories, workspaces and Gas City request beads must never include it. Give contestants only the brief, created under their own roots as described in `setup/README.md`.

Provider credentials stay in each provider's local configuration (for example `~/.codex`) and are never copied into the workspace, the records or this repository.
