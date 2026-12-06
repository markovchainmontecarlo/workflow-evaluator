---
name: workflow-evaluation
description: Prepare, run, score and record a comparison of software-delivery workflows with this repository. Use to set up an experiment trial, dispatch candidates through their native systems, collect evidence, score exact candidates, write evidence records, calculate measurements, or add a new workflow or assignment.
---

# Workflow evaluation

The evaluator compares whole workflow products on one assignment from retained evidence. Native systems run the contestants; this repository supplies the assignment, scoring, records, measurement and reporting. Read [docs/overview.md](../../../docs/overview.md) first.

## Route the task

| Task | Read |
| --- | --- |
| Record format, missing values, provenance and corrections | [references/evidence.md](references/evidence.md) |
| Install, launch, inspect, cancel and clean up candidates | [references/setup.md](references/setup.md) |
| Score a candidate independently | [references/scoring.md](references/scoring.md) |
| Add a workflow, candidate or assignment | [references/extending.md](references/extending.md) |
| Write and render the report | [executive-report skill](../executive-report/SKILL.md) |

## Procedure for one trial

1. Freeze identities: evaluator commit, brief SHA-256, scorer manifest, candidate files, tool revisions and binary versions.
2. Prepare each attempt in fresh, isolated locations and dispatch through its native system. Record the dispatch acknowledgment.
3. Observe with native read-only commands; never repair, nudge or assemble contestant work. Record every operator action with its time, actor and effect.
4. After the native terminal state, collect terminal records, PR readback and usage with `tools/evidence/`.
5. Score the exact delivered head, or an identified committed local candidate; record `no-candidate` when nothing integrated exists.
6. Write attempt records, run `tools/metrics/calculate.py`, write report content, and run `tools/report/build.py`.
7. Clean up only resources the trial created, through native commands, and read back the result.

## Rules

- Keep scorer material, controls, history and prior diagnoses out of contestant context.
- Never change a historical outcome or identity; add a dated correction.
- Keep command exits, test counts and acceptance separate; never report an unscorable attempt as 0 of N.
- Publish relative paths only; declare omissions. No credentials, transcripts or private repository contents.
- Do not add an engine, scheduler, registry or plugin layer; extend records and experiment material instead.

## Install

Use in place from a checkout of this repository, or copy or symlink `.agents/skills/workflow-evaluation` and `.agents/skills/executive-report` into your agent's skills directory (for example `~/.codex/skills/` or `~/.claude/skills/`). Then install the tools: `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`.
