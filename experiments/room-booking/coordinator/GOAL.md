## Intent

I want one Room Booking comparison trial on the Application Foundation seed: each selected candidate workflow receives the same brief in its own fresh repository, runs to its native terminal state, and is scored independently, so the evaluator's records and report explain correctness, delivery, elapsed time, resource use, recovery and interventions.

## In scope

- Preparing one fresh contestant repository, isolated services and an evidence directory per selected candidate, following `experiments/room-booking/seed/README.md` and `experiments/room-booking/setup/README.md`.
- Installing each workflow from its maintained public owner at the candidate's pinned revision, dispatching it with the candidate's settings, and observing it through its native commands.
- Collecting native terminal records, PR readback and provider session usage after each attempt ends.
- Scoring each exact delivered head, or an explicitly identified committed local candidate, with `experiments/room-booking/scoring/score-head.sh`.
- Writing experiment, attempt and rate records under a new dated directory `experiments/room-booking/history/<date>-<name>/`, calculating measurements and rendering the report.

## Requirements

- The coordinator is not a contestant: it never edits a contestant repository, repairs a contestant's work, nudges a running workflow or assembles a candidate.
- Contestants receive only the brief (Goal Loop through `setup/make-goal.py`, Gas City through a request bead). Scorer material, controls, history and prior diagnoses stay outside every contestant repository, workspace and prompt.
- Freeze the brief SHA-256, `scoring/SHA256SUMS`, candidate files and installed tool revisions before the first dispatch; nothing frozen changes afterwards.
- Every provider prompt answered after dispatch, and every other operator action that affects an attempt, is recorded with time, actor and effect.
- Records follow `docs/evidence.md`: missing values carry a reason; an unscorable attempt is `no-candidate`, never 0 of 68; command exits, test counts and acceptance stay separate.
- Credentials stay in local provider configuration and never enter records. Public records use relative paths only.
- Cancel and clean up only resources this trial created, with each system's native commands.

## Out of scope

- Changing Application Foundation, any workflow product, the brief, the scenarios or the scorer during the trial.
- Retrying a failed attempt as if it were the original; any follow-up is a separate attempt with `kind: follow-up` and an explicit parent.
- Publishing results before the report records each attempt's evidence.

## Achievement evidence

- `experiments/room-booking/history/<date>-<name>/attempts/*.json` exists for every dispatched candidate, each citing its native terminal record, PR readback, scoring exits and usage ledger.
- `scoring/<attempt>/scenarios.log` and `*.exit` exist for every scored commit, and `shasum -a 256 -c SHA256SUMS` in `experiments/room-booking/scoring` passed before each scoring run.
- `tools/metrics/calculate.py` writes `metrics.json` for the trial, and `tools/report/build.py` produces the PDF, evidence companion, data and ZIP.
- Native readback shows every trial-owned worker, City, supervisor, Compose project and scoring job stopped.
