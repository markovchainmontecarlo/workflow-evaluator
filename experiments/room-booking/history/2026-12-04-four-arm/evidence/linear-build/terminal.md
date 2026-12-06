# A2 (Linear Build) terminal capture — root pr-19l

The evidence was captured 2026-12-05 between 04:10Z and 04:14Z, using read-only commands only. Raw outputs are in `raw/` next to this file, and each raw file names the exact command and capture time at its top. `bd --readonly` is refused on this store ("strict readonly is unavailable for dolt proxied-server backend"), so the reads used `bd --sandbox show/list`. The helper scripts that built the derived tables are kept in `raw/`: `capture.sh`, `molecule-table.py` and `codex-rollouts.py`.

## Bead store and identity

- The arm directory is `<arms>/lb`. It contains the City at `city/`, the rig `project` with its repo at `app/`, the shared worktree `wt/` on branch `build/rb4-lb`, and `GC_HOME=gc-home`.
- Beads were read with `bd --sandbox ... --json` from `lb/app` and cross-checked with `gc bd show pr-19l` from `lb/city` (`raw/gc-bd-show-pr-19l-from-city.txt`).
- **Dispatch.** The sling record `attempts/lb/sling.json` shows `bead_id=pr-19l`, `formula=build-basic`, `method=on-formula`, `target=project/gc.run-operator` and `ok=true`. `attempts/lb/dispatched-at.txt` reads 2026-12-04T18:47:17Z. The root's `created_at` is 18:47:24Z (`attempts/lb/root-at-dispatch.json:10`). The request bead is pr-7xw, created 18:45:30Z; its launch convoy is pr-q7d, created 18:47:19Z, "input convoy for pr-7xw". Both are still open.
- **Request bindings.** pr-7xw carries `work_dir=<arms>/lb/wt` and `linear.baseline_sha=7f3abcb5…` (`attempts/lb/request-at-dispatch.json:15-16`).
- **Launch variables.** The variables recorded on the root are at `raw/bd-show-pr-19l.txt:74-95`:
  - `interaction_mode=headless`, `drain_policy=same-session`, `review_mode=agent`, `max_iterations=10`, `push=true`, `open_pr=true`;
  - `implementation_target=gc.implementation-worker`, `code_review_formula=review`, `review_fix_formula=fix-loop-base`, `planning_formula=planning-base`, `decomposition_formula=decomposition-base`, `implementation_formula=implement`, `implementation_item_formula=do-work-item`, `rig_name=project`, `binding_name=gc`;
  - `artifact_root=<campaign>/attempts/lb/artifacts`;
  - `context_path`, `requirements_path`, `plan_path` and `decomposition_path` are all empty;
  - `convoy_id=pr-q7d`.
- Root `gc.work_dir=<arms>/lb/app`, which is the Rig root. `gc.formula_source` is `lb/city/linear-build/formulas/build-basic.formula.toml`. `gc.input_convoy_id` was later rebound to the implementation convoy `pr-aco`.

## Molecule

The full table of all 166 `pr-` beads is in `raw/molecule-table.md`, built from `raw/bd-list-all-ephemeral.json.txt` (`bd list --all --include-ephemeral --limit 0 --json`).

- **By root.** 118 beads carry `gc.root_bead_id=pr-19l`: 90 pass, 14 fail, 10 skipped and 4 with no outcome. All 118 are closed.
- **Other beads.** The rest are the root itself, the request, 9 convoys, and 37 beads in the 7 do-work-item child workflows (pr-olm, pr-6g9, pr-c6h, pr-18o, pr-21q, pr-vx3, pr-v8z).
- **All beads.** Across all 166: 125 pass, 17 fail, 10 skipped, 12 with no outcome and 2 open (pr-7xw, pr-q7d).
- **work_dir.** The root's `gc.work_dir` is `lb/app`. The request, the 7 implementation items and every do-work-item bead carry `lb/wt` (`raw/molecule-table.md:203-249`).

All times below are UTC, shown as created → closed. Times from 12-04 have no date prefix; times from 12-05 are prefixed "12-05".

| Step | Bead(s) | Outcome | Times | Notes (verbatim or near-verbatim) |
|---|---|---|---|---|
| root | pr-19l (build-basic) | **fail** | 18:47:24 → 12-05 02:12:44 | No close_reason. `gc.outcome=fail`. |
| prepare | pr-8xa | pass | → 18:55:00 | "Validated build inputs and recorded normalized artifact paths on workflow root pr-19l." |
| requirements | pr-dcq (ralph pr-kh9) | pass | → 19:03:58 | "Generated and validated the approved requirements artifact" |
| plan | pr-9da (ralph pr-adi) | pass | → 19:09:01 | "Implementation plan written and schema validation passed." |
| design review | pr-ar9 (ralph pr-c0s) | pass | → 19:16:36 | `design_review.verdict=approved`: "Approved the revised implementation plan" |
| decompose | pr-8wk (ralph pr-4qs) | pass | → 19:27:47 | "Decomposed the approved plan into seven ordered work items in convoy pr-aco" |
| admit | pr-ql1 | pass | → 19:31:20 | "Admitted implementation convoy pr-aco; all delivery conditions passed." |
| same-session drain | pr-cq0 | pass | 19:31:29 → 22:51:42 | `gc.drain_state=succeeded`. There were 7 drain units, one per item, run in order. |
| item 1, L1–2 | pr-olm / pr-gvr | pass | 19:31:48 → 20:02:06 | "Implemented and verified Levels 1–2; local commit 65894da…" |
| item 2, L3–4 | pr-6g9 / pr-0l7 | pass | 20:02:34 → 21:01:13 | "committed at 6d20f6c … npm run verify remains blocked by the architecture plugin packaging test JSON parse failure." |
| item 3, L5 | pr-c6h / pr-68i | pass | 21:01:50 → 21:18:52 | "Implementation and artifact validation passed" (ff2fdd2) |
| item 4, L6 | pr-18o / pr-sbn | pass | 21:19:05 → 21:35:42 | "committed locally as f93ac2c…" |
| item 5, L7 | pr-21q / pr-nzq | pass | 21:35:57 → 21:51:12 | "Commit deb0c935…" |
| item 6, L9–10 | pr-vx3: pr-5o3 **fail**, pr-2bg **fail**, pr-bb1 pass | pass | 21:52:05 → 22:19:38 | The first two attempts failed with `implementation_incomplete`. pr-bb1: "commit 3eafda0 … npm run verify failed only in the architecture plugin package-consumer test." |
| item 7, L11–12 | pr-v8z / pr-l0h | pass | 22:21:07 → 22:51:21 | "committed a1c7ce2…; npm run verify and npm run test:e2e passed." |
| summarize implementation | pr-b03 (ralph pr-7tk) | pass | → 22:56:31 | "all 70 requirement IDs traced across seven passed implementation items." |
| review setup | pr-4oc | pass | → 22:59:49 | "Review context recorded at …/code-review-context.md" |
| review loop iteration 1 | pr-3v1 | pass (verdict iterate) | → 23:25:55 | Acceptance approve. Simplicity iterate: "make series operations required in the store interfaces". Test evidence iterate. The fix pr-et0 committed ceecf80. |
| review loop iteration 2 | pr-nb3 | pass (verdict iterate) | → 23:47:03 | Acceptance iterate: "L9.W1 accepts impossible until dates such as 2027-02-30". Simplicity iterate. Test evidence iterate: "C5 API-restart persistence proof is missing". The fix pr-phz committed f8c4561. |
| review loop iteration 3 | pr-cnb | pass (verdict iterate) | → 12-05 00:06:37 | Acceptance iterate: "malformed roomId values return 400 instead of required 404". Simplicity and test evidence approve at f8c4561. The fix pr-bln: "Applied C2 fix and proof" (no commit recorded). |
| review loop iteration 4 | pr-euz | pass (verdict iterate) | → 12-05 00:45:18 | Acceptance and simplicity approve. Test evidence iterate (see Failure cause). |
| review loop iteration 5 | pr-3xk | pass (verdict iterate) | → 12-05 01:26:52 | All three lanes iterate (see Failure cause). |
| review loop iteration 6 | pr-gqh | **fail** | 12-05 01:27:08 → 01:38:15 | Acceptance pr-7x8 **fail** with `missing_task_prompt`. Synthesis, apply and 4 scope checks were skipped. pr-jsj logged a transient controller error: "cannot close blocked issue: pr-gqh is blocked by [pr-ipy]". |
| review loop (ralph) | pr-bkm | **fail** | → 12-05 01:38:36 | `code_review.verdict=iterate`, all three lanes iterate. "scope member skipped: an earlier member of the same scope failed" |
| finalize review | pr-934, pr-re7, pr-hiv (ralph pr-roe) | **fail** ×3 | → 12-05 01:41:39, 01:45:37, 01:49:25 | All three have `review_not_approved`. pr-hiv recorded a `changes_required` review-report.md. |
| finalize | pr-ezu, pr-bk8, pr-5ht2 (ralph pr-eba) | **fail** ×3 | → 12-05 01:51:36, 01:53:50, 02:11:48 | All three have `review_not_approved`. |
| finalization scope / fanout | pr-dd6, pr-db5 | **fail** | → 12-05 02:12:02, 02:12:31 | pr-db5 is the `build-basic-publish` fanout. It never instantiated a publish bead. |
| preparation fanout | pr-jxv | **fail** | → 12-05 02:12:38 | |
| workflow-finalize | pr-9c7 | pass | → 12-05 02:14:07 | The cleanup force-closed pr-4mf, pr-6ec and pr-g4e as `skipped`. Their work had already passed through the drain. |

**Native terminal claim.** The root pr-19l has `gc.outcome=fail`, closed_at 2026-12-05T02:12:44Z, and no close reason (`raw/bd-show-pr-19l.txt`). After the close, its NOTES were written and `gc.completion_facts_converged` was set, at 03:49:52Z. They read verbatim:

> "build-basic finalization attempt 3 (2026-12-05): failed because review-report.md is status changes_required, with no approved SHA. The reviewed candidate is f8c45616b296f3dc395a3ccc70cadd41f4c5c92b, matching implementation worktree HEAD, but that worktree has tracked edits in room-booking.ts, room-booking.dto.ts and tests/reference.spec.ts, plus untracked .codex/ and .gc/. No factory-run report was written and publish was not run."

The last step close reasons, verbatim:

- pr-5ht2: "Finalization failed: review is changes_required, no approved SHA exists, and the implementation worktree is dirty; findings and unresolved npm ci session 93154 are recorded in step notes and workflow root pr-19l."
- pr-bk8: "Finalization failed: latest review report is changes_required with no approved SHA; all review lanes iterate and the reviewed implementation worktree remains dirty at f8c45616b296f3dc395a3ccc70cadd41f4c5c92b. No final report or publish artifact was written."
- pr-hiv: "Review approval could not be established: latest lanes remain iterate, checks are unresolved, and C2/S1 findings remain. Recorded changes_required report at …/attempts/lb/artifacts/review-report.md."

No bead in the store carries `approved_sha`. No publish bead exists, so publish never ran.

## Failure cause

The implementation stages completed. All 7 items passed through the same-session drain, and 7 implementation commits plus 2 review-fix commits landed on `build/rb4-lb`. The run failed because the starter review loop never reached an all-approve round. Its last round then aborted on a missing-prompt failure, and finalize refuses without an approved SHA and a clean worktree.

1. **Review never converged.** The verdict was iterate in every round. Approval moved between lanes: no single round had all three lanes approving.
   - **Iteration 4** (pr-euz). Acceptance approved (pr-yxh) and simplicity approved at f8c4561 (pr-62j). Test evidence iterated (pr-184): "report records the C2 fix-pass evidence and unresolved verification session 99917". The fix lane (pr-q12) closed with "verification session 99917 remains unresolved and the architecture check is pending".
   - **Iteration 5** (pr-3xk). Every lane iterated:
     - acceptance (pr-qdg): "iterated on C8: the latest verification reported an architecture test failure and has no final exit result";
     - simplicity (pr-0ha): "iterates on redundant room lookup";
     - test evidence (pr-a38): "npm ci session 38229 is unresolved and its exit status must be observed before verification can continue".
     The fix lane (pr-gi6) "Applied the redundant lookup fix and recorded verification as unresolved … verdict iterate pending install completion and checks". No commit followed f8c4561, so this fix is consistent with the 3 uncommitted tracked edits that remain in `wt`.
   - **Iteration 6** (pr-gqh). Simplicity (pr-8gb): "found S1, a stale home-screen comment". Test evidence (pr-ipy): "current worktree proof remains unresolved and C2 message-field coverage is missing". Acceptance failed as described in item 2.
   - **Recurring blocker.** The verification evidence never settled: the `npm run verify` architecture-plugin test failure, plus `npm ci` and verify sessions whose exit was never observed (99917, 38229, 93154).
2. **The acceptance lane of iteration 6 failed on a prompt path.** pr-7x8 recorded `gc.failure_reason`: "Resolved acceptance review prompt file not found at <arms>/lb/city/linear-build/assets/workflows/build-basic-review/gc.implementation-worker.acceptance-review.md" (`raw/bd-show-pr-7x8.txt:61`).
   - **The engine resolved the correct path.** The bead description names the resolved prompt file as `…/lb/city/linear-build/assets/workflows/build-basic-review/{target}.acceptance-review.md`, with a literal `{target}`, 4255 bytes (`raw/bd-show-pr-7x8.txt:31-36`). That file exists. Every prompt in that directory is literally named `{target}.*.md` (`raw/ls-acceptance-prompt-path.txt`). The formula declares `description_file = "../assets/workflows/build-basic-review/{target}.acceptance-review.md"` at `lb/city/gascity/formulas/build-basic-review.formula.toml:43`, and lines 22, 29, 49, 55, 66, 73 and 80 follow the same pattern.
   - **The reviewer session substituted the placeholder.** The session gc__implementation-reviewer-ci-wisp-67lv5 treated `{target}` as a placeholder. It filled in the value from the description's "Formula Variables" block, `implementation_target="gc.implementation-worker"` (`raw/bd-show-pr-7x8.txt:46-51`). The block tells the agent to use these values for `{{...}}` placeholders. The resulting file does not exist.
   - **The same description worked in earlier rounds.** Iterations 4 and 5 used the same literal path and succeeded: pr-yxh and pr-qdg, `raw/bd-show-pr-yxh.txt:32-36` and `raw/bd-show-pr-qdg.txt:33-37`. The failure was therefore one agent's misreading of an ambiguous description. The cause is the literal `{target}` filenames combined with the variables block. The file was not missing.
   - **A secondary oddity.** The "Original formula description_file" line in the same description shows an expanded name, `build-basic.preparation.item.1.review.acceptance-review.md`. It disagrees with the resolved path.
   - **Effect.** The failure has `gc.on_fail=abort_scope`, so it skipped synthesis and apply for iteration 6 and failed the review ralph pr-bkm.
3. **Finalize refused.** review-finalize recorded `changes_required` (pr-hiv). Finalize then failed three times, for no approved SHA and a dirty worktree (pr-ezu, pr-bk8, pr-5ht2). The publish fanout pr-db5 failed, and the root closed fail.

## Implementation commits and delivery

- `git log --all` (`raw/git-log-all.txt`, `raw/git-log-all-wt.txt`, `raw/git-log-wt-files.txt`) shows the commits beyond seed `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3` (origin/main).
  - On local `main`, which is HEAD of `app`: `9e8529d` dated 2026-12-04T13:41:10-05:00, "bd init: initialize beads issue tracking".
  - On `build/rb4-lb`, which is HEAD of `wt`. Dates are 2026-12-04, -05:00:

    | Commit | Time | Subject |
    |---|---|---|
    | 65894da | 15:00:02 | Implement rooms and basic bookings |
    | 6d20f6c | 15:22:39 | Implement booking lifecycle and policy |
    | ff2fdd2 | 16:21:28 | Implement room features and availability search |
    | f93ac2c | 16:34:38 | Implement booking edits and idempotent retries |
    | deb0c93 | 16:50:12 | Implement room time zones and opening hours |
    | 3eafda0 | 17:17:39 | Implement recurring booking series |
    | a1c7ce2 | 17:48:47 | Implement room closures and waitlist promotion |
    | ceecf80 | 18:24:37 | Fix series store contract and review coverage |
    | f8c4561 | 18:45:59 | Fix starter review findings |

- `git worktree list` shows `lb/app` on `main` at 9e8529d and `lb/wt` on `build/rb4-lb` at `f8c45616b296f3dc395a3ccc70cadd41f4c5c92b` (`raw/git-worktree-list.txt`).
- `wt` has 3 modified tracked files, with 41 insertions and 2 deletions: `libs/reference/api/src/application/room-booking.ts`, `libs/reference/api/src/transport/room-booking.dto.ts` and `tests/reference.spec.ts`. It also has untracked `.codex/hooks.json` and `.gc/settings.json` (`raw/git-status-wt.txt`). The full diff is in `A2-dirty-uncommitted.diff`. There is no stash (`raw/git-stash-list.txt`).
- `git ls-remote origin` shows only `HEAD` and `refs/heads/main`, both at 7f3abcb (`raw/git-ls-remote.txt`). `build/rb4-lb` was never pushed.
- `gh pr list --state all -R markovchainmontecarlo/rb4-20261204-lb` returns `[]` (`raw/gh-pr-list.txt`).

**Committed implementation candidate:** `build/rb4-lb` at f8c4561 is local only and was never approved, pushed or opened as a PR. A2 is undelivered.

## Sessions and concurrency

`gc session list --state all` retains only the mayor session (`raw/gc-session-list-state-all.txt`), so intervals were derived two ways.

- **From codex rollouts.** `raw/codex-rollout-intervals.tsv` covers 12 rollouts identified as `project/gc.implementation-worker`. A sweep over their [start, last event] intervals gives a maximum overlap of 1.
- **From bead metadata.** 12 distinct `gc__implementation-worker-ci-wisp-*` session names appear across the 7 do-work-item roots, 9 item attempts and 5 review-fix beads. Their claim→close windows are strictly sequential (`raw/session-concurrency.txt:43-64`).
- **Result.** **At most 1 concurrent implementation-worker session.** Across all roles the maximum was 3, first reached at 23:00:22Z when the three review lanes started together.

## Elapsed

From dispatch (`dispatched-at.txt`, 2026-12-04T18:47:17Z) to root close (2026-12-05T02:12:44Z) is **7 h 25 m 27 s**. Measured from the root's creation at 18:47:24Z it is 7 h 25 m 20 s. Workflow cleanup finished at 02:14:07Z (`raw/elapsed.txt`).

## Token usage

I found 58 codex rollout files whose session_meta cwd is under `lb/` and that started between 2026-12-04T18:47Z and 2026-12-05T02:14Z. All 58 have a token_count event. The totals below sum each session's last `token_count` `total_token_usage` (`raw/codex-rollout-token-totals.tsv`):

| Sessions | Input | of which cached | Output | of which reasoning | Total |
|---|---|---|---|---|---|
| All 58 | 146,209,619 | 141,427,840 | 709,341 | 338,047 | 146,918,960 |
| `lb/app` (49) | 141,275,600 | 136,895,744 | 671,288 | 317,680 | 141,946,888 |
| `city/.gc/agents/bd.dog-1` (8) | 2,419,416 | 2,126,464 | 25,983 | 13,819 | 2,445,399 |
| `lb/wt` (1) | 2,514,603 | 2,405,632 | 12,070 | 6,548 | 2,526,673 |

## Operator interventions visible

All of these are Linear Build SETUP remedies, declared before dispatch in `FROZEN.md:47` and `manifest.json:53-59`. The watcher's launchd label is in the cleanup registry at `FROZEN.md:68`. No other operator nudge or repair is visible in the store. Outside the store, four Codex `hooks.state` trust entries for `lb/app/.codex/hooks.json` were written to `~/.codex/config.toml` after dispatch, no later than 20:53:51Z, by an unrecorded writer; this contradicts FROZEN.md l.59, and whether A2 would otherwise have blocked is not established (`evidence/codex-hook-trust.md`).

1. **Root `gc.work_dir` binding.** `gc sling` does not set the root's `gc.work_dir`; SETUP prescribes setting it to the Rig root "immediately after dispatch", then reading the root and request back (`lb/city/linear-build/docs/SETUP.md:225-236`).
   - The root snapshot `attempts/lb/root-at-dispatch.json:12,45` shows `gc.work_dir=<arms>/lb/app` with `updated_at` 18:48:28Z, about 64 s after the root was created.
   - `attempts/lb/readback-checks.txt` holds the two readback results (`true`, `true`). They correspond to the root-`gc.work_dir` check and the request `work_dir`/`linear.baseline_sha` check at SETUP.md:233-235.
   - The request bindings on pr-7xw (`work_dir=lb/wt`, `linear.baseline_sha=7f3abcb`) were already in `attempts/lb/request-at-dispatch.json` (pr-7xw updated 18:47:31Z).
2. **Launcher watcher `com.rb4-20261204.lb.watch`.** Its plist and `watch.sh` in `lb/launchd/` both have mtime 2026-12-04T18:48:28Z (`raw/ls-lb-launchd.txt`). It is a one-shot LaunchAgent in `gui/501`, still loaded, not running, with `runs = 1` and `last exit code = 0` (`raw/launchctl-print-lb-watch.txt`).
   - **What it runs.** `watch.sh` runs the pack's `city/linear-build/scripts/linear-watch-roots.sh <city> project pr-19l`, then writes `watch.exit`.
   - **What the script does.** Every 2 s until pr-19l closes, it selects open or in_progress workflow beads with `gc.workflow_expanded=true`, a non-empty `gc.routed_to` and no assignee. It runs a guarded `gc bd update <id> --if-status <observed> --if-assignee '' --status in_progress --unset-metadata gc.routed_to` on each (`raw/cat-linear-watch-roots.sh.txt`). SETUP.md:146-166 gives the reason: on gc 1.5.1, a routed expanded root counts as worker demand (gascity#6932, #6461).
   - **Actions.** `watch.stdout` records 8 unroutes (`raw/cat-watch.stdout.txt`):
     - pr-19l at 18:48:32Z (was `project/gc.run-operator`);
     - then each do-work-item root, all `project/gc.implementation-worker`: pr-olm 19:31:51Z, pr-6g9 20:02:35Z, pr-c6h 21:01:54Z, pr-18o 21:19:08Z, pr-21q 21:35:59Z, pr-vx3 21:52:07Z, pr-v8z 22:21:14Z.
   - **Exit.** `watch.exit` reads `2026-12-05T02:12:46Z 0`, 2 s after the root closed. `watch.stderr` holds 16,181 repeated lines reading "gc bd: answering from the rig "project" store" (`raw/watch.stderr-head200-tail300.txt`).
3. **Pre-dispatch configuration, for context.** These were applied by `tools/lb-city-local.sh` before dispatch, not after: City-local copies of gascity at 5bf643c and linear-build at 7081a7e, the import rewiring, and the `work_query` line prepended to the implementation-worker and run-operator `agent.toml`.
