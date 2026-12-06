# Experiment template

Copy this directory to `experiments/<name>/` and replace every `<placeholder>`. The core tools read the records described in [docs/evidence.md](../../docs/evidence.md); nothing in `tools/` changes for a new experiment.

| Path | Fill in |
| --- | --- |
| `README.md` | What the assignment asks, current status, and links to each part |
| `experiment.json` | Seed pin and license, brief SHA-256, scorer manifest, scenario total, controls, common conditions |
| `brief/` | The exact contestant brief; `CHANGES.md` when it adapts an earlier brief |
| `seed/` | How to create a fresh contestant repository at the pinned revision; license notice for derived material |
| `scoring/` | Independent harness, audit of assertions beyond the brief's wording, `SHA256SUMS` |
| `candidates/` | One record per configuration (see `candidates/example.json`) |
| `setup/` | Install, launch, inspect, cancel and clean up per workflow, linking to each maintained owner |
| `coordinator/` | Optional Goal and Handoff for a coordinating agent |
| `history/<date>-<name>/` | After a trial: `experiment.json`, `candidates/`, `attempts/` (see `attempts/example.json`), `rates/`, `evidence/`, `OMISSIONS.md`, `report/` |

Start report content from [templates/report](../report/content.json). The [workflow-evaluation skill](../../.agents/skills/workflow-evaluation/SKILL.md) walks through a trial.
