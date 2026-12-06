# Adding a workflow, candidate or assignment

The core tools read only the record contract. Extending the evaluator means adding records and experiment material, not changing `tools/`.

## Add a candidate to an existing experiment

1. Write `experiments/<name>/candidates/<id>.json` following [docs/evidence.md](../../../../docs/evidence.md). Keep `source.kind` (`stock`, `modified-copy`, `custom-pack`) separate from `settings`, and use native setting names.
2. For a modified copy, publish only content you may redistribute: your own additions with file names and locations. Reference unlicensed upstream material by URL and revision.
3. Add the workflow's install, launch, inspect, cancel and cleanup steps to the experiment's setup page, linking to the workflow's maintained documentation.

## Add an assignment

1. Copy [templates/experiment](../../../../templates/experiment/README.md) to `experiments/<name>/`.
2. Write the brief and record its SHA-256. If it adapts an earlier brief, record every changed line and why in `brief/CHANGES.md`.
3. Pin the starting application with its license and any seed edits applied to a fresh clone.
4. Write the scorer, its audit of assertions beyond the brief's wording, and `scoring/SHA256SUMS`.
5. Write candidates, setup and, if used, coordinator Goal and Handoff.
6. After a trial, create `history/<date>-<name>/` with its own `experiment.json`, records, evidence, `OMISSIONS.md` and report content.

## Import a completed campaign

Keep original identities and outcomes. Copy public-safe originals byte-identically, sanitize coordinator records, convert ledgers to relative names, and add dated `corrections` for anything collected later. Keep any import script that reads private locations outside the repository or in an ignored directory.
