# Room Booking experiment

A bundled software assignment: implement Room Booking Levels 1–12 (rooms and bookings; conflicts and cancellation; booking policy; features and availability search; editing with versions; time zones and opening hours; concurrency and idempotency; recurring series; series changes; closures; waitlists with promotion) on a starting application, and deliver one open pull request. An independent 68-scenario acceptance suite, withheld from contestants, scores the delivered head.

**Status:** the Application Foundation-based setup below is untested and unvalidated. No attempt, scoring or control run has used it, and no results exist for it.

## Current setup: Application Foundation

| Part | Path | Notes |
| --- | --- | --- |
| Identities | `experiment.json` | Seed pin, brief SHA-256, scorer manifest |
| Starting application | [seed/README.md](seed/README.md), `seed/NOTICE` | Application Foundation `64dc559`, MIT, no seed edits |
| Brief | [brief/L01-L12.md](brief/L01-L12.md), [brief/CHANGES.md](brief/CHANGES.md) | Historical brief with its seed-specific lines adapted |
| Scoring | `scoring/` | `run.mjs` adapted; `lib.mjs` and `levels/L01–L12.mjs` unchanged; `score-head.sh`; scorer-owned `compose.yaml`; `AUDIT.md`; `SHA256SUMS` |
| Candidates | `candidates/*.json` | The five historical configurations with their pins and settings |
| Setup | [setup/README.md](setup/README.md), `setup/make-goal.py` | Setup, launch, inspection, cancellation and cleanup per workflow |
| Coordination | [coordinator/](coordinator/README.md) | Goal and Handoff for a public Goal Loop coordinator |

Scoring material, history and prior diagnoses never enter contestant context.

## History

| Campaign | Seed | Result status |
| --- | --- | --- |
| [2026-12-04-four-arm](history/2026-12-04-four-arm/README.md) | Private Golden Path-derived seed `7f3abcb5` with the original brief and frozen scorer | Completed; imported unchanged with a generated executive report |

Historical results describe their own seed, brief and scorer. They are not results for the current setup.
