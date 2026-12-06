# Evidence contract

Every tool reads the same JSON records from one evidence directory (an experiment run or a dated history directory). Records preserve original observations; calculation and presentation happen later.

```
<evidence-dir>/
  experiment.json
  candidates/<candidate-id>.json
  attempts/<attempt-id>.json
  rates/<date>-<model>.json
  evidence/            sanitized supporting files cited by records and reports
  report/              content.json, sources.json, dist/ (generated)
```

Paths inside records are relative to the evidence directory.

## Missing values

Any measured field may hold a missing value instead of an observation:

```json
{ "missing": "no-candidate", "reason": "No integrated committed candidate existed to score." }
```

| `missing` | Meaning |
| --- | --- |
| `not-measured` | The observation was possible but was not collected |
| `unavailable` | The source record does not exist or cannot be read |
| `not-applicable` | The measurement does not apply to this attempt or workflow |
| `no-candidate` | Nothing scorable was produced; never report this as 0 of N |

Tables render missing values as a dash. The reason stays in the structured data and evidence companion.

## `experiment.json`

| Field | Content |
| --- | --- |
| `id`, `title`, `date` | Identity of this experiment or campaign |
| `status` | For example `historical record` or `untested and unvalidated` |
| `seed` | `{repository, revision, visibility, license, description}` |
| `brief` | `{path, sha256}` of the exact contestant text |
| `scorer` | `{path, manifest, manifestSha256}`; manifest lists per-file SHA-256 |
| `scenarioTotal` | Number of independent acceptance scenarios |
| `controls` | `{positive, negative}` each `{revision, passed, total, note}` or a missing value |
| `common` | Conditions held the same (model, effort, delivery request, host, cutoff) |

## `candidates/<id>.json`

| Field | Content |
| --- | --- |
| `id`, `label` | Stable id and reader-facing label |
| `workflow` | Product or pack name, e.g. `Goal Loop`, `Gas City Build Basic` |
| `source` | `{kind, repository, revision, notes}`; `kind` is `stock`, `modified-copy` or `custom-pack` |
| `modifications` | `{patch, files, purposes}` for a modified copy; `null` otherwise |
| `settings` | Execution settings with native names and values |
| `engine` | `{name, version}` of the runtime and provider binary |
| `model`, `effort` | Model and reasoning effort for contestant roles |

Stock means unchanged product source, prompts and formulas; supported settings may differ. A modified copy is never stock.

## `attempts/<id>.json`

| Field | Content |
| --- | --- |
| `id`, `candidate` | Attempt id and candidate id |
| `kind`, `parent` | `initial`, `follow-up` or `repair`; `parent` names the attempt a follow-up responds to |
| `dispatch`, `terminal` | ISO-8601 UTC: dispatch acknowledgment and native terminal timestamp |
| `timingNotes` | Observed blocks or exclusions, each `{label, seconds, source}` |
| `native` | `{id, status, claim, claimsComplete}`; `claimsComplete` is the native success claim as a boolean |
| `order` | Presentation order in tables |
| `delivery` | `{pr, state, merged, head, remoteMatches, reason}`; `pr` is `null` when nothing was delivered, with the observed `reason` |
| `scored` | `{sha, kind, checks}`; `checks` holds command exit codes (`install`, `verify`, `build`, `e2e`) |
| `tests` | `{unit, architecture, e2e}` each `{passed, total}` from scoring logs, or missing values |
| `acceptance` | `{passed, total, failures: [{scenario, requirement, explicit}]}` or a missing value |
| `usage` | `{sessions, input, cachedInput, output, reasoning, ledger, boundary}` |
| `peakImplementationWorkers`, `peakAllRoles` | Integer or missing value |
| `nativeRounds` | List of `{kind, count, limit}`; kinds are not interchangeable |
| `reviewedCandidate` | What the native approval covered compared with what was delivered |
| `recovery` | List of `{failure, action, actor, outcome}`; `actor` is `autonomous`, `native`, `pack-remedy`, `operator` or `unknown` |
| `interventions` | List of `{description, actor, effect}` |
| `provenance` | List of `{claim, source}` citing evidence files |
| `corrections` | List of `{date, field, previous, value, source}`; historical values are never silently rewritten |

Command exits (`scored.checks`), repository test counts (`tests`) and independent acceptance (`acceptance`) are three separate observations. A command exit of 0 is not a test count, and a missing candidate is not a failed test.

## `rates/<date>-<model>.json`

```json
{ "model": "...", "checked": "YYYY-MM-DD", "source": "https://...", "currency": "USD",
  "perMillion": { "uncachedInput": 0.0, "cachedInput": 0.0, "output": 0.0 },
  "exclusions": "..." }
```

## Session ledgers

`tools/evidence/codex_sessions.py` writes a ledger: `{selection, sessions: [{session, files, cwd, start, end, input, cachedInput, output, reasoning, total, role}], totals}`. `files` and `cwd` are relative to the supplied roots; absolute paths are never written. An attempt's `usage.ledger` points at its ledger and `usage.boundary` states what the selection includes and excludes.

Continuation rollout files sharing a native session ID contribute one ledger row. `files` lists every selected rollout relative to the session directory. Counters come from the latest usage observation at or before the requested end, including downward corrections; they are not summed across continuations. Sessions are selected by their recorded start time, so this is not a delta accounting window for conversations started earlier.
