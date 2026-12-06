# A3 (stock headless) terminal capture — root pr-c1q

The evidence was captured 2026-12-05 between 05:18Z and 05:20Z, using read-only commands only. Raw outputs are in `raw/` next to this file, and each raw file names the exact cwd, command and capture time at its top and its exit code at the bottom. `bd --readonly` is refused on this store, so the reads used `bd --sandbox show/list`. The helper scripts are kept in `raw/`: `capture.sh`, `molecule-table.py`, `metadata-keys.py`, `ancestry.sh`, `session-concurrency.py` and `codex-rollouts.py`.

## Bead store and identity

- The arm directory is `<arms>/stockh`. It contains the City at `city/`, the rig `project` with its repo at `app/`, nine per-item git worktrees under `app/worktrees/`, and `GC_HOME=gc-home` (`raw/ls-arm.txt`).
- Beads were read with `bd --sandbox ... --json` from `stockh/app` and cross-checked with `GC_HOME=… gc bd --rig project show pr-c1q` from `stockh/city`, which answered from the rig "project" store with the same bead (`raw/gc-bd-show-pr-c1q-from-city.txt`).
- **Dispatch.** `attempts/stockh/sling.json` records the sling of `build-basic` onto request pr-44v, target `project/gc.run-operator`, workflow pr-c1q, ok. `attempts/stockh/dispatched-at.txt` reads 2026-12-04T18:47:31Z; `sling.stderr` is empty (`raw/cat-attempts-small-files.txt`). The root was created 18:47:36Z. The request pr-44v ("Room Booking — Levels 1–12 assignment", created 18:45:31Z) and its launch convoy pr-hw8 ("input convoy for pr-44v", 18:47:33Z) are still open.
- **Launch variables.** The variables recorded on the root are at `raw/bd-show-pr-c1q.txt:45-66`:
  - `interaction_mode=headless`, `drain_policy=separate`, `review_mode=agent`, `max_iterations=10`, `push=false`, `open_pr=false`;
  - `implementation_target=gc.implementation-worker`, `code_review_formula=review`, `review_fix_formula=fix-loop-base`, `planning_formula=planning-base`, `decomposition_formula=decomposition-base`, `implementation_formula=implement`, `implementation_item_formula=do-work-item`, `rig_name=project`, `binding_name=gc`, `binding_prefix=gc.`;
  - `artifact_root=<campaign>/attempts/stockh/artifacts`;
  - `context_path`, `requirements_path`, `plan_path` and `decomposition_path` are all empty;
  - `convoy_id=pr-hw8`.
- `gc.input_convoy_id` and `gc.build.implementation_convoy_id` were rebound to the implementation convoy pr-ebj. The root carries **no `gc.work_dir`**. `gc.formula_source` is the gc-home cached `gascity/formulas/build-basic.formula.toml` (`raw/bd-show-pr-c1q.txt:22-44`).

## Molecule

The full table of all 177 `pr-` beads is in `raw/molecule-table.md`, built from `raw/bd-list-all-ephemeral.json.txt` (`bd --sandbox list --all --include-ephemeral --limit 0 --json`). The lb script attributes the separate-drain child workflows unchanged; only ROOT, REQUEST and the extra metadata keys were changed.

- **By root.** 101 beads carry `gc.root_bead_id=pr-c1q`: 97 pass, 2 fail (pr-9uv, pr-42o) and 2 skipped (pr-m0l, pr-ofa). All are closed.
- **Other beads.** The rest are the root, the request, 11 convoys, and 63 beads in the 9 do-work child workflows (pr-if3, pr-t4h, pr-4qz, pr-pdt, pr-rz2, pr-b62, pr-5qm, pr-qvd, pr-cg9).
- **All beads.** Across all 177: 148 pass, 9 fail, 8 skipped, 10 with no outcome and 2 open (pr-44v, pr-hw8).
- **work_dir.** Only the nine work items carry `work_dir`, each `stockh/app/worktrees/<item id>` (`raw/molecule-table.md:216-224`). The root and request carry none.

All times below are UTC, shown as created → closed. Times from 12-04 have no date prefix; times from 12-05 are prefixed "12-05". Every root_md bead was created 18:47:36–37 except the work items and review iterations.

| Step | Bead(s) | Outcome | Times | Notes (verbatim or near-verbatim) |
|---|---|---|---|---|
| root | pr-c1q (build-basic) | **fail** | 18:47:36 → 12-05 05:10:06 | No close_reason, no notes. `gc.outcome=fail`. |
| prepare | pr-54e | pass | → 18:51:43 | "Validated build-basic inputs, created the writable artifact root, and recorded normalized artifact paths on the workflow root." |
| requirements | pr-9uw (ralph) / pr-9ak | pass | → 18:59:14 | "Created and validated requirements artifact covering all Levels 1–12 work items and conventions." |
| plan | pr-9cq (ralph) / pr-05h | pass | → 19:08:01 | "Created and validated the implementation plan at the workflow-recorded path." |
| design review | pr-wst | pass | → 23:34:03 | "Plan review completed; report records Revise first findings and readiness blockers." Session gc__review-synthesizer-ci-wisp-p7qx, the session blocked at "Hooks need review" from about 19:12Z (`A3-hook-trust-intervention.md`). |
| decompose | pr-i22 (ralph) / pr-4bz | pass | → 23:39:25 | "Created nine implementation work items and convoy pr-ebj; validated decomposition artifact at …/decomposition.md; PR authority conflict recorded." |
| separate drain | pr-9uv | **fail** | → 12-05 02:42:50 | No close_reason. `gc.drain_state=failed`, `gc.drain_on_item_failure=continue`, `gc.drain_count=9`. Manifest rows 0–3, 5, 6 succeeded; rows 4 (pr-zbf/pr-rz2), 7 (pr-m0l/pr-qvd) and 8 (pr-ofa/pr-cg9) failed (`raw/bd-show-pr-9uv.txt:31`). |
| WI-01 pr-pac, L1–L4 foundation | do-work pr-if3, impl pr-1p4 | pass | 23:39:52 → 12-05 00:03:39 | "Implemented and committed room and booking foundation as df22133; build, lint, unit checks and all 3 PostgreSQL browser tests passed" |
| WI-02 pr-wzg, L5 + L7 | do-work pr-t4h, impl pr-zbi | pass | 23:40:00 → 12-05 02:37:17 | "Implemented and verified room features, local opening hours, availability, and partial room updates in commit fcbe48c742a1…" |
| WI-03 pr-dab, L6 | do-work pr-pdt, impl pr-2w3 | pass | 23:40:21 → 12-05 00:59:23 (anchor) | "Implemented versioned PATCH edits … commit c6305ed." Root pr-pdt closed pass 00:14:50 with "Failed: claimed workflow latch is not normal worker work…" |
| WI-04 pr-30f, L8 | do-work pr-4qz, impl pr-ni6 | pass | 23:40:08 → 12-05 01:42:18 (anchor) | "Implemented idempotent booking creation in commit f78fca29…; npm run verify stopped at two architecture fixture environment failures." Root pr-4qz closed pass 00:15:41 with "Could not execute: gc.kind=workflow marks this as a latch…" |
| WI-05 pr-zbf, L9–L10 | do-work pr-rz2, impl pr-wwt | drain row **fail**; anchor pass | 23:40:44 → 12-05 03:15:24 (anchor) | Root pr-rz2 closed 02:38:40 (`gc.outcome=pass`, manifest `fail`): "Failed: claimed bead is a gc.kind=workflow latch, not normal implementation work." pr-wwt then "Committed recurring-series foundation as b4ed4e8b…. End-to-end integration remains blocked by missing booking persistence and API owners in this worktree." |
| WI-06 pr-iy8, L11 | do-work pr-5qm, impl pr-q4p | pass | 23:41:26 → 12-05 01:45:23 (anchor) | "Implemented serialized room closures in commit 1937ccc2…; build and database-backed tests remain unverified because webpack-cli and vite are unavailable" |
| WI-07 pr-a90, L12 | do-work pr-b62, impl pr-3h9 | pass | 23:41:11 → 12-05 02:17:27 | "Implemented waitlist backend in commit 9358bc6; … npm run verify has unrelated architecture fixture failures." |
| WI-08 pr-m0l, frontend | do-work pr-qvd, impl pr-kbj, anchor pr-ksq | **fail** ×3 | 23:41:37 → 12-05 02:44:53 | See Failure cause. pr-m0l itself closed `skipped` at 05:10:33 by workflow cleanup. |
| WI-09 pr-ofa, integration C5/C8 | do-work pr-cg9, impl pr-8so, anchor pr-yvj | **fail** ×3 | 23:41:49 → 12-05 02:48:57 | See Failure cause. pr-ofa closed `skipped` at 05:10:34. |
| summarize implementation | pr-gbv (ralph) / pr-86m | pass | → 12-05 02:45:41 | "Canonical implementation summary validated; status blocked pending open implementation items." |
| review setup | pr-8jm | pass | → 12-05 02:48:50 | "Review context created and recorded on workflow root: …/build-basic-review-context.md" |
| review loop iteration 1 | pr-3a1 | pass (verdict iterate) | → 12-05 03:25:56 | |
| review loop iteration 2 | pr-vt8 | pass (verdict iterate) | 03:26:06 → 03:43:25 | All three lanes iterate. Acceptance: "recurring series, frontend integration, integrated verification, Level 4 focused test, and waitlist writer serialization remain unresolved". |
| review loop iteration 3 | pr-oq0 | pass (verdict iterate) | 03:43:54 → 04:17:26 | All three lanes iterate. Simplicity: "duplicate non-atomic room booking writes and mismatched room lock keys". |
| review loop iteration 4 | pr-spc | pass (verdict iterate) | 04:17:34 → 04:30:44 | Simplicity approve; acceptance iterate "for API contract defects and incomplete assigned work"; test evidence iterate. |
| review loop iteration 5 | pr-zwq | pass (verdict iterate) | 04:31:03 → 04:50:03 | Simplicity approve (pr-yd8); acceptance and test evidence iterate. |
| review loop iteration 6 | pr-0ui3 | pass (verdict iterate) | 04:50:11 → 05:03:57 | All three lanes iterate. Apply pr-8cze: "Applied fixes in registered worktrees; review remains iterate for missing pr-zbf, pr-m0l, and pr-ofa worktree evidence." |
| review loop (ralph) | pr-42o | **fail** | → 12-05 05:04:03 | No close_reason. `gc.max_attempts=6`, `gc.failed_attempt=6`, attempt_log six `fail` entries (`raw/bd-show-pr-42o.txt:37-53`). The launch var was `max_iterations=10`. |
| finalize review | pr-n2n (ralph) / pr-e23 | pass | → 12-05 05:07:05 | "Recorded validated iteration-6 review report; verdict is changes_required with substantive implementation and verification gaps." |
| finalize | pr-553 (ralph) / pr-i7n | pass | → 12-05 05:09:06 | "Final report recorded and validated; implementation remains blocked per review." |
| publish | pr-fmv | pass | → 12-05 05:10:03 | "Publishing disabled; recorded no-op with final artifacts. Build result remains blocked per final report." |
| workflow-finalize | pr-v1w | pass | → 12-05 05:10:34 | "workflow cleanup: subtree bead force-closed via skip directive" |

**Native terminal claim.** The root pr-c1q has `gc.outcome=fail`, closed_at 2026-12-05T05:10:06Z, and no close reason or notes (`raw/bd-show-pr-c1q.txt`). Its only failed root_md children are the drain pr-9uv and the review ralph pr-42o. The publish step pr-fmv closed pass, verbatim:

> "Publishing disabled; recorded no-op with final artifacts. Build result remains blocked per final report."

pr-fmv carries `gc.build_outcome=blocked`, `gc.publish_mode=disabled`, `gc.publish_outcome=noop`, `gc.work_outcome=no-op` and `gc.final_report=…/factory-run.md` (`raw/bd-show-pr-fmv.txt`).

**Artifacts** (`raw/artifacts-status-lines.txt`, `raw/ls-artifacts.txt`):

- `factory-run.md:13`: `status: blocked`. Its summary reads "The final review verdict is **changes required** because recurring series, frontend integration, and integrated verification remain incomplete." It also says "**Publish outcome:** not published". Its coverage marks L4.W1–5, L9.W1–5, L10.W1–5, C5, C6 and C8 `blocked`, and the rest `covered`.
- `review-report.md:13`: `status: changes_required` (producer `build-basic-review`, attempt 6).
- `implementation-summary.md:13`: `status: blocked`.
- `starter-review-synthesis-iteration-6.md:3`: "**Verdict: iterate.**" Every earlier synthesis file also says iterate.
- There are per-item summaries for pr-pac, pr-wzg, pr-30f, pr-dab, pr-zbf, pr-a90, pr-iy8 and pr-ofa. There is no pr-m0l directory, and the `task-pr-m0l-summary.md` that pr-ksq required is absent.

## Candidate identification

**No native record names one integrated committed candidate SHA for the whole build.**

- No bead carries `approved_sha`, `gc.approved_sha`, a branch key or a candidate key. The distinct metadata keys are in `raw/metadata-keys.txt`.
- The only SHA in bead metadata is `gc.implementation.commit=fcbe48c742a1198c66c85788e7ddab5910a7d62a` on pr-zbi, which is the WI-02 (pr-wzg) item commit only (`raw/bd-show-pr-zbi.txt:66`).
- The finalize, finalize-review and publish beads name no SHA. pr-fmv records `publish_mode=disabled` and `build_outcome=blocked`.
- The root and request carry no `work_dir` or worktree. The nine work items each carry their own `work_dir=…/stockh/app/worktrees/<id>`.
- Other SHAs appear only in per-item close reasons: pr-pac df22133c98de…, pr-wzg fcbe48c742a1…, pr-30f f78fca290702…, pr-dab c6305edfb6ab…, pr-zbf b4ed4e8b4f0e…, pr-a90 9358bc60d46d…, pr-iy8 1937ccc20328…. pr-ksq and pr-yvj name the seed 7f3abcb5… as the HEAD of the pr-m0l and pr-ofa worktrees.
- `review-report.md` and `factory-run.md` name no SHA. The review report says "the review used recorded source anchors and worktrees".

**Git.** `git log --all` (`raw/git-log-all.txt`, `raw/git-log-all-graph.txt`) shows seed `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3` (origin/main), the pre-dispatch bd-init `856eac0` (2026-12-04T13:39:51-05:00, local `main`, HEAD of `app`), and seven implementation commits. None of the seven is on any branch. All are detached worktree HEADs. Their times are shown in UTC on 12-05:

| Commit | UTC | Subject |
|---|---|---|
| df22133 | 00:00:11 | Implement room and booking foundation |
| c6305ed | 00:38:44 | Add versioned booking edits |
| 1937ccc | 01:28:00 | Add serialized room closures |
| f78fca2 | 01:37:32 | Implement idempotent booking creation |
| 9358bc6 | 02:05:16 | feat(api): add waitlist admission and promotion |
| fcbe48c | 02:34:27 | Implement room features and availability |
| b4ed4e8 | 03:10:43 | Implement recurring series foundation |

`git branch -a -vv` lists only `main` (856eac0, ahead 1 of origin/main), `origin/HEAD` and `origin/main` (`raw/git-branch-a-vv.txt`, `raw/git-branch-r.txt`). The stash is empty (`raw/git-stash-list.txt`). The prepare-worktree steps record that each item worktree was created detached "from fetched origin/main", which is the seed (`raw/molecule-table.md:64,67,78,88,91,98,107,114,126`).

**Worktrees** (`raw/git-worktree-list.txt`, `raw/worktree-pr-*.txt`). All nine item worktrees are detached.

| Path | HEAD | Branch | Commits beyond seed | Dirty files | Implements |
|---|---|---|---|---|---|
| `app` | 856eac0 | main | 856eac0 (bd init) | untracked `.agents/`, `.codex/`, `.gc/`, `worktrees/` | — |
| `app/worktrees/pr-pac` | df22133 | detached | df22133 | 9 (8 M, 1 ??) | WI-01, L1–L4, C1–C4, C7 |
| `app/worktrees/pr-wzg` | fcbe48c | detached | fcbe48c | 4 M | WI-02, L5 + L7 |
| `app/worktrees/pr-dab` | c6305ed | detached | c6305ed | 4 (3 M, 1 ??) | WI-03, L6 |
| `app/worktrees/pr-30f` | f78fca2 | detached | f78fca2, df22133 | 0 | WI-04, L8 |
| `app/worktrees/pr-zbf` | b4ed4e8 | detached | b4ed4e8 | 0 | WI-05, L9–L10 (foundation only) |
| `app/worktrees/pr-iy8` | 1937ccc | detached | 1937ccc, df22133 | 5 (4 M, 1 ??) | WI-06, L11 |
| `app/worktrees/pr-a90` | 9358bc6 | detached | 9358bc6 | 3 (2 M, 1 ??) | WI-07, L12 |
| `app/worktrees/pr-m0l` | 7f3abcb | detached | none | 0 | WI-08, frontend (not implemented) |
| `app/worktrees/pr-ofa` | 7f3abcb | detached | none | 0 | WI-09, integration C5/C8 (not implemented) |

The item-to-level mapping is from `artifacts/decomposition.md:248-256`. The dirty edits are uncommitted review-fix changes; pr-pac, pr-iy8 and pr-a90 each have an untracked `room-write-lock.ts`.

**Ancestry** (`raw/ancestry-matrix.txt`, `git merge-base --is-ancestor` over all ordered pairs of the eight non-seed tips). The only ancestor relations are df22133 ⊂ f78fca2 and df22133 ⊂ 1937ccc. No tip contains every other tip, whether or not 856eac0 is counted, and no implementation tip contains 856eac0. **No single commit integrates the build.** Seven partial, mutually divergent item commits exist, and WI-08 and WI-09 produced none.

**Remote.** `git ls-remote https://github.com/markovchainmontecarlo/rb4-20261204-stockh.git` shows only `HEAD` and `refs/heads/main`, both at 7f3abcb (`raw/git-ls-remote.txt`). `gh pr list --state all -R markovchainmontecarlo/rb4-20261204-stockh` returns `[]` (`raw/gh-pr-list.txt`). Push and PR were disabled by launch vars.

**Committed implementation candidate:** none integrated. A3 is undelivered, and the build outcome is natively recorded as `blocked`.

## Failure cause

The run had four causes, described below.

1. **Three drain items failed when the do-work workflow root was treated as worker work.** The drain manifest failure reasons, verbatim:
   - row 4, pr-rz2: "Claimed bead is gc.kind=workflow, a workflow latch without a normal implementation step task contract."
   - row 7, pr-qvd: "Claimed gc.kind=workflow latch is not normal implementation-worker work and contains no implementation step task contract."
   - row 8, pr-cg9: "gc.kind=workflow marks this bead as a latch; formula steps are separate beads."

   The same latch failure text appears on four do-work roots that closed `pass`: pr-4qz, pr-pdt, pr-5qm (classes `workflow_latch_routed_to_worker` / `workflow_latch_claimed_as_worker`) and pr-rz2. Those items still finished because their implement steps ran after the root closed. The drain uses `on_item_failure=continue`, so it settled `failed` at 02:42:50.
2. **The frontend and integration items produced no code.** The failed beads, verbatim:
   - pr-kbj (WI-08 implement): "Failed: required frontend API contracts and validator control metadata are unavailable in the assigned worktree; workflow root pr-qvd is already closed." `gc.failure_reason`: "Assigned worktree has only the health API and shell UI; required booking API operations and frozen frontend labels are unavailable. The claimed workflow root is already closed, and no validator control bead is exposed, so implementation summary validation and root summary-path update cannot be completed." Class `required_frontend_contract_missing`.
   - pr-ksq (WI-08 close anchor): "Failed: source anchor pr-m0l has no implementation commit or required summary evidence; source anchor left open." `gc.failure_reason`: "Source anchor pr-m0l worktree contains only baseline commit 7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3; required summary …/artifacts/task-pr-m0l-summary.md is absent." Class `missing_implementation_evidence`.
   - pr-8so (WI-09 implement): "Final integration not run: required work items pr-zbf and pr-m0l remain open. Blocked summary: …/artifacts/pr-ofa/implementation-summary.md". `gc.failure_reason`: "Final integration cannot proceed while required work items pr-zbf (recurring series) and pr-m0l (frontend routes, data access, and accessibility) remain open." Class `integration_dependencies_open`.
   - pr-yvj (WI-09 close anchor): "Could not close source anchor pr-ofa: its implementation summary is blocked and records no source commit; worktree remains at 7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3." Class `implementation_commit_missing`.

   The root cause of pr-kbj is structural. Each item worktree starts from the seed, so the frontend item could not see the backend that the other items committed in their own worktrees.
3. **Review never converged.** The verdict was iterate in all six iterations. The only lane approvals were simplicity in iterations 4 and 5. The review-report.md findings, verbatim headings:
   - "Recurring series and series changes remain incomplete."
   - "Frontend integration remains incomplete."
   - "Integrated persistence and verification remain incomplete." Empty-database migration, API-restart persistence, `npm run verify`, `npm run build` and full `npm run test:e2e` evidence are missing.
   - "Room writes need one shared lock owner."
   - "Versioned-edit evidence needed repair."
   - "Verification and traceability were repaired for completed lanes."

   The ralph pr-42o exhausted `gc.max_attempts=6` and closed fail at 05:04:03, although the launch var was `max_iterations=10`.
4. **Finalization recorded the blocked outcome.** Finalize-review wrote `changes_required`, finalize wrote `factory-run.md` `status: blocked`, and publish recorded a disabled no-op. The root then closed fail.

The 9 failed beads are pr-c1q, pr-9uv, pr-42o, pr-qvd, pr-kbj, pr-ksq, pr-cg9, pr-8so and pr-yvj. pr-c1q, pr-9uv and pr-42o have no close reason or `gc.failure_reason`.

## Sessions and concurrency

`gc session list --state all` retains only the mayor session (`raw/gc-session-list-state-all.txt`), so intervals were derived two ways (`raw/session-concurrency.txt`). Upstream Build Basic has no cap on implementation-worker sessions.

- **From codex rollouts.** `raw/codex-rollout-intervals.tsv` has 24 rollouts named `project/gc.implementation-worker-1` through `-7`. A sweep over their [start, last event] intervals gives a maximum overlap of **6**, first reached 2026-12-05T00:20:11Z. Across all roles the maximum was 8, also at 00:20:11Z; run-operator peaked at 3.
- **From bead metadata.** There are 18 distinct `gc__implementation-worker-ci-wisp-*` sessions. Their claim → close windows also reach **6** concurrent sessions, first at 00:38:48Z, on pr-2w3, pr-3h9, pr-b62, pr-ni6, pr-t4h and pr-zbi (`raw/session-concurrency.txt:39-59`).
- **Result.** **At most 6 concurrent implementation-worker sessions**, during the separate drain from about 00:20Z to 00:40Z.

## Elapsed

From `raw/elapsed.txt`:

- Dispatch (2026-12-04T18:47:31Z) to root close (2026-12-05T05:10:06Z) is **10 h 22 m 35 s** (37,355 s).
- Excluding the hook-trust blocked window, 19:12:00Z → 23:30:36Z (4 h 18 m 36 s), it is **6 h 03 m 59 s** (21,839 s).
- Workflow cleanup finished at 05:10:34Z.

## Token usage

I found 83 codex rollout files whose session_meta cwd is under `stockh/` and that started between 2026-12-04T18:47Z and the root close. All 83 started before 05:10:06Z, and all have a token_count event. No rollout had its cwd under `app/worktrees/`. The totals below sum each session's last `token_count` `total_token_usage` (`raw/codex-rollout-token-totals.tsv`):

| Sessions | Input | of which cached | Output | of which reasoning | Total |
|---|---|---|---|---|---|
| All 83 | 217,943,964 | 211,676,160 | 873,460 | 445,445 | 218,817,424 |
| `stockh/app` (79) | 216,941,699 | 210,802,048 | 858,785 | 436,714 | 217,800,484 |
| `city/.gc/agents/bd.dog-1` (4) | 1,002,265 | 874,112 | 14,675 | 8,731 | 1,016,940 |

## Operator interventions visible

1. **Codex hook trust (unattributed).** The plan-review session was blocked at "Hooks need review" from about 19:12Z until trust entries for `stockh/app/.codex/hooks.json` appeared in `~/.codex/config.toml`; work resumed at 23:30:36Z. See `A3-hook-trust-intervention.md`. That incident was not re-investigated here.
2. **No other intervention is visible.**
   - No stockh launchd job or watcher exists. `launchctl list` shows only `com.rb4-20261204.lb.watch` (`raw/launchctl-list-grep.txt`).
   - `stockh/` contains only `app/`, `city/` and `gc-home/` (`raw/ls-arm.txt`).
   - `attempts/stockh/` holds only the pre-dispatch bead, config and sling records (`raw/ls-attempts-stockh.txt`).
   - The root carries no `gc.work_dir`, so no post-dispatch root binding was applied, unlike A2, where SETUP prescribed one.   - `city/.gc/events.jsonl` (24 MB) was not analysed.
