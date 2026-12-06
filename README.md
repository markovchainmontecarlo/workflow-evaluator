# Workflow Evaluator

Reproducible comparisons of software-delivery workflows: structured evidence records, deterministic measurement and readable executive reports.

The repository separates reusable tools from experiment-specific material. The tools read retained records, calculate measurements and render reports; they never run contestants. Native systems (Goal Loop, Gas City, Temporal, provider CLIs) own execution.

**Status:** focused offline regression tests cover session accounting, missing acceptance and report packaging. The Application Foundation scoring harness and native setup instructions remain untested and unvalidated. The historical Room Booking campaign is imported from retained records; no new campaign, scoring or control run has been performed with this repository.

## Layout

| Path | Owns |
| --- | --- |
| `tools/evidence/` | Collectors that turn native records into evidence files (provider session ledgers, interval overlap) |
| `tools/metrics/` | Deterministic measurement over evidence records |
| `tools/report/` | Report renderer: layout, PDF, evidence companion, structured data and ZIP |
| `templates/` | Starting points for a new experiment and a new report |
| `experiments/<name>/` | One assignment: brief, starting application, scoring, candidates, setup, coordination and dated history |
| `.agents/skills/` | Repository-local skills for running evaluations and writing executive reports |
| `docs/` | Overview, evidence contract and measurement definitions |

Start with [docs/overview.md](docs/overview.md).

## Install

Python 3.11 or later for the tools; Node 22 for the Room Booking scoring harness.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

## Use

```sh
# Calculate measurements for an experiment's evidence
.venv/bin/python tools/metrics/calculate.py experiments/room-booking/history/2026-12-04-four-arm

# Render the report (PDF, evidence companion, data, build source and ZIP)
.venv/bin/python tools/report/build.py experiments/room-booking/history/2026-12-04-four-arm
```

The [Room Booking experiment](experiments/room-booking/README.md) documents setup, launch, inspection, cancellation and cleanup for each candidate workflow.

## Contributor checks

After installing the requirements, run `python -m unittest discover -s tests -v`. These checks use synthetic records and temporary directories; they do not run AI providers or a Room Booking campaign.

## License

MIT; see [LICENSE](LICENSE). Material derived from Application Foundation keeps its MIT notice. Third-party workflow packs without a license are referenced by URL and revision, never copied.
