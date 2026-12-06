# Contributor routing

This repository evaluates software-delivery workflows from retained evidence. Read [docs/overview.md](docs/overview.md) first; it explains what the reusable core owns and what each experiment owns.

| Task | Start here |
| --- | --- |
| Prepare, run, score or inspect an evaluation | [workflow-evaluation skill](.agents/skills/workflow-evaluation/SKILL.md) |
| Write or render an executive report | [executive-report skill](.agents/skills/executive-report/SKILL.md) |
| Record format and missing values | [docs/evidence.md](docs/evidence.md) |
| Measurement definitions | [docs/measurements.md](docs/measurements.md) |
| Room Booking assignment | [experiments/room-booking/README.md](experiments/room-booking/README.md) |
| Add an experiment | [templates/experiment/README.md](templates/experiment/README.md) |

## Rules

- Keep the core generic. `tools/` must not name a workflow, product or assignment; experiment knowledge lives under `experiments/<name>/`.
- Native systems own execution, cancellation and cleanup. Do not add a workflow engine, scheduler, registry or plugin framework here.
- Never change a recorded historical outcome or identity. Add a dated `corrections` entry instead.
- Keep scorer material, controls and prior diagnoses out of contestant context.
- Public content only: no personal or absolute home paths, credentials, provider transcripts, account directories or private repository contents. Use repository-relative paths and declare omissions in the experiment's `OMISSIONS.md`.
- Do not copy files from unlicensed third-party packs or repositories; reference them by URL and revision.
