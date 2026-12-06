# Evidence records

The contract is [docs/evidence.md](../../../../docs/evidence.md); measurement definitions are in [docs/measurements.md](../../../../docs/measurements.md). This reference covers how to write records well.

## Writing an attempt record

- Copy native identities exactly: Workflow and run ids, root bead ids, commit SHAs, PR numbers.
- `native.claimsComplete` is the workflow's own success claim as a boolean; the claim text goes in `native.claim`.
- `delivery.pr` is `null` when nothing was delivered, with the observed reason. Read back state, merged, head and whether the remote branch equals the head.
- `scored.checks` holds exit codes only. `tests` holds counts read from scoring logs. `acceptance` holds the scenario result with each failure aligned to a requirement ID and whether the brief states it explicitly.
- `usage` comes from a ledger written by `tools/evidence/codex_sessions.py`. `usage.boundary` states the selection (working directories, window) and anything included or excluded, such as maintenance sessions.
- `peakImplementationWorkers` and `peakAllRoles` come from `tools/evidence/overlap.py` over intervals derived from native records. Use a missing value with a reason when not measured.
- `nativeRounds` lists each loop unit with its own kind; never sum different kinds.
- `recovery` and `interventions` name the actor: `native`, `autonomous`, `pack-remedy`, `operator` or `unknown`.
- Every claim cites a file under the evidence directory in `provenance`.

## Sanitizing evidence

Native records often contain absolute paths, account names and private repository text. Before publishing:

- Replace private locations with named placeholders and list them in `OMISSIONS.md`.
- Publish coordinator-written terminal records and short verbatim excerpts; keep transcripts, raw dumps and contestant artifacts private.
- Hash the published copy. A sanitized copy's hash does not prove identity with the original.
- Keep byte-identical copies only for material that is already public-safe, such as the brief and scorer.

## Collectors

```sh
.venv/bin/python tools/evidence/codex_sessions.py --sessions-dir ~/.codex/sessions \
  --cwd-prefix <attempt-root> --start <dispatch> --end <terminal> --out usage-ledger.json
.venv/bin/python tools/evidence/overlap.py intervals.json --implementation-role <role>
```

Run the collector after the attempt ends, against the attempt's own directories and window. A selection that also matches another attempt's directories is wrong; narrow the prefix.
