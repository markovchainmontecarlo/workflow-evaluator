# Handoff

The target checkout is the workflow-evaluator repository. The Room Booking experiment directory holds the brief, Application Foundation seed instructions, scoring harness, candidate definitions and setup instructions; none of them has been executed yet.

## Plan

- Choose the candidates for this trial from `experiments/room-booking/candidates/` and a host with the ports and services each needs.
- Freeze identities: evaluator commit, brief SHA-256, `scoring/SHA256SUMS`, candidate files, tool revisions and binary versions.
- Per candidate: create the contestant repository (seed/README.md), install and configure the workflow (setup/README.md), resolve provider startup prompts, dispatch and record the acknowledgment time.
- Observe each attempt through native read-only commands until its native terminal state or the 24-hour cutoff.
- Collect terminal records, PR readback and usage ledgers; score exact heads one at a time; write attempt records.
- Calculate, write report content with explicit hypotheses separate from measurements, render and package.
- Stop and clean up every trial-owned resource and read back the result.

## Decisions

## Evidence

## Open uncertainty

- The Application Foundation-based brief, seed instructions, scoring harness and setup instructions are untested; the first trial is also their first execution. Record harness defects as scorer findings, not contestant failures.

## Log
