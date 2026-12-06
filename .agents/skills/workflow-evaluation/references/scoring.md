# Independent scoring

Each experiment owns its scorer under `experiments/<name>/scoring/`, with a `SHA256SUMS` manifest recorded in `experiment.json`. For Room Booking, `score-head.sh` documents its inputs and host requirements in its header.

## Rules

- Score the exact open PR head. When nothing was delivered, score an explicitly identified committed local candidate and mark it undelivered. Never score uncommitted files, and never assemble a candidate from partial work.
- Use a fresh clone per scored commit; refuse to reuse a directory.
- Verify the scorer manifest before every run.
- Run required repository checks exactly as the brief states (for Room Booking, with `ROOM_BOOKING_NOW` unset), and keep every command's exit code.
- Run scenarios against scorer-owned services, isolated from contestant services.
- Score one job at a time when the repository's own checks need fixed host ports.
- Align each failing scenario with the brief: an explicit requirement, or one of the audited assertions beyond the brief's wording (a scorer-alignment finding).
- Score the positive and negative controls with the same harness before trusting results for a new seed or harness. Until then, record both controls as missing.

## Recording results

Copy exits into `scored.checks`, test counts from the logs into `tests`, and scenario results into `acceptance`. Keep the scoring logs in the evidence directory and cite them.
