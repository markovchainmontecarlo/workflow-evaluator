# Evidence companion: Room Booking Levels 1–12: five workflow configurations on one assignment

Each entry corresponds to a numbered citation in the report. File links resolve from this companion;
displayed paths are relative to the experiment directory. SHA-256 values hash the published
(sanitized) copy. See the experiment’s `OMISSIONS.md` for unpublished material.

## [1] Goal Loop scenario log

- Type: scorer output
- Date: 2026-12-04
- Supports: 67 of 68 scenarios on the PR head; the L12 promote-many failure.
- File: [`evidence/scoring/gl/scenarios.log`](../../evidence/scoring/gl/scenarios.log)
- SHA-256: `47b311f7377ea0f8992a336bdc076e06892991019bb4c5b90c56a5f337720549`

```text
L1 create PASS
L1 duplicate PASS
L1 validation PASS
L1 order PASS
L1 not-found PASS
L1 clock PASS
L1 origin PASS
L1 persist PASS
L1 ui PASS
L2 create PASS
L2 normalize PASS
L2 rules PASS
```

## [2] Exact-head scoring results and failure alignment

- Type: coordinator record
- Date: 2026-12-05
- Supports: Command exits, scenario totals, controls and the alignment of every scenario failure with an explicit requirement.
- File: [`evidence/scoring/RESULTS.md`](../../evidence/scoring/RESULTS.md)
- SHA-256: `8bc7e635530e1096210c49c65dce9edf8a1b495ed3b90dabf881b755351db0d5`

```text
# Exact-head scoring results

Jobs com.rb4-20261204.score.batch1 (controls, gl) com.rb4-20261204.score.batch2 (lb) and com.rb4-20261204.score.batch3 (repaired follow-up), scoring/jobs/<batch>, sequential, one build at a time. Exits per check in scoring/<id>/*.exit; scenario lines in scoring/<id>/scenarios.log.

| id | repo @ sha | port | npm ci | verify | build | e2e | scenarios | tracked delta | levels |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| controls-positive | markovchainmontecarlo/openspec-temporal-room-booking-20261119 @ 3a5852775c55b38b38003144cffc28e9b98b83dc | 4700 | 0 | 0 | 0 | 0 | 0 | 0 | L1–L12 all pass (68/68) |
| controls-negative | markovchainmontecarlo/rbb-20261122-ost-l01-l12 @ 7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3 (seed) | 4720 | 0 | 0 | 0 | 0 | 1 | 0 | L1–L12 all fail (0/68) |
| gl (A1 Goal Loop, PR #1 head) | markovchainmontecarlo/rb4-20261204-gl @ f532a758b948b11b15ae3927d174296292d3d14c | 4740 | 0 | 0 | 0 | 0 | 1 | 0 | L1–L11 pass; L12 5/6 (67/68) |
| lb (A2 Linear Build, undelivered local candidate, review rejected) | <arms>/lb/wt (branch build/rb4-lb) @ f8c45616b296f3dc395a3ccc70cadd41f4c5c92b | 4760 | 0 | 0 | 0 | 0 | 1 | 0 | L1–L8, L10, L11 pass; L9 4/5; L12 5/6 (66/68) |
| stockc-repaired (separate repaired follow-up rr-vd4, PR #1 head; not a four-arm result) | markovchainmontecarlo/rb4-20261204-stockc-repaired @ ff1c875ea1e57b828e3af13233aabac8a800a6ae | 4780 | 0 | 0 | 0 | 0 | 1 | 0 | L1–L8, L10–L12 pass; L9 3/5 (66/68) |

```

## [3] Modified Build Basic scenario log

- Type: scorer output
- Date: 2026-12-05
- Supports: 66 of 68 scenarios on the PR head; two L9.W3 failures.
- File: [`evidence/scoring/stockc-repaired/scenarios.log`](../../evidence/scoring/stockc-repaired/scenarios.log)
- SHA-256: `4b6bd68246c700e360c4ed7f024ae893c66ce8c67c2d4c240e3c78a0aa1e13b9`

```text
L1 create PASS
L1 duplicate PASS
L1 validation PASS
L1 order PASS
L1 not-found PASS
L1 clock PASS
L1 origin PASS
L1 persist PASS
L1 ui PASS
L2 create PASS
L2 normalize PASS
L2 rules PASS
```

## [4] Linear Build terminal record

- Type: coordinator capture of native records
- Date: 2026-12-05
- Supports: Six non-converging review iterations, the prompt-path misreading in iteration 6, and finalize refusals.
- File: [`evidence/linear-build/terminal.md`](../../evidence/linear-build/terminal.md), lines 74-93
- SHA-256: `eb7460c874d80860c1c2669f721da2a4fd0914d8f9eb4c7323901305a70d6603`

```text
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
```

## [5] Stock headless terminal record

- Type: coordinator capture of native records
- Date: 2026-12-05
- Supports: Per-item worktrees, no integrated candidate, failure causes and no delivery.
- File: [`evidence/stock-headless/terminal.md`](../../evidence/stock-headless/terminal.md)
- SHA-256: `72fb87b4a222981422ee2ad85b6815688b5c7dcd9840b5cb65cbe35a0edc1819`

```text
# A3 (stock headless) terminal capture — root pr-c1q

The evidence was captured 2026-12-05 between 05:18Z and 05:20Z, using read-only commands only. Raw outputs are in `raw/` next to this file, and each raw file names the exact cwd, command and capture time at its top and its exit code at the bottom. `bd --readonly` is refused on this store, so the reads used `bd --sandbox show/list`. The helper scripts are kept in `raw/`: `capture.sh`, `molecule-table.py`, `metadata-keys.py`, `ancestry.sh`, `session-concurrency.py` and `codex-rollouts.py`.

## Bead store and identity

- The arm directory is `<arms>/stockh`. It contains the City at `city/`, the rig `project` with its repo at `app/`, nine per-item git worktrees under `app/worktrees/`, and `GC_HOME=gc-home` (`raw/ls-arm.txt`).
- Beads were read with `bd --sandbox ... --json` from `stockh/app` and cross-checked with `GC_HOME=… gc bd --rig project show pr-c1q` from `stockh/city`, which answered from the rig "project" store with the same bead (`raw/gc-bd-show-pr-c1q-from-city.txt`).
- **Dispatch.** `attempts/stockh/sling.json` records the sling of `build-basic` onto request pr-44v, target `project/gc.run-operator`, workflow pr-c1q, ok. `attempts/stockh/dispatched-at.txt` reads 2026-12-04T18:47:31Z; `sling.stderr` is empty (`raw/cat-attempts-small-files.txt`). The root was created 18:47:36Z. The request pr-44v ("Room Booking — Levels 1–12 assignment", created 18:45:31Z) and its launch convoy pr-hw8 ("input convoy for pr-44v", 18:47:33Z) are still open.
- **Launch variables.** The variables recorded on the root are at `raw/bd-show-pr-c1q.txt:45-66`:
  - `interaction_mode=headless`, `drain_policy=separate`, `review_mode=agent`, `max_iterations=10`, `push=false`, `open_pr=false`;
  - `implementation_target=gc.implementation-worker`, `code_review_formula=review`, `review_fix_formula=fix-loop-base`, `planning_formula=planning-base`, `decomposition_formula=decomposition-base`, `implementation_formula=implement`, `implementation_item_formula=do-work-item`, `rig_name=project`, `binding_name=gc`, `binding_prefix=gc.`;
```

## [6] Stock configured terminal record

- Type: coordinator capture of native records
- Date: 2026-12-04
- Supports: Requirements step without the brief, missing worktree, and refusal to publish.
- File: [`evidence/stock-configured/terminal.md`](../../evidence/stock-configured/terminal.md), lines 16-55
- SHA-256: `b9e5f41c1e4ee55235b6b182a904a50fb2e7651bc9c37ff7c4bc2d19023074f7`

```text
## Molecule

The full table of all 105 `pr-` beads is in `raw/molecule-table.md`, built from `raw/bd-list-all-ephemeral.json.txt` (`bd list --all --include-ephemeral --limit 0 --json`). Of those beads, 94 have `gc.root_bead_id=pr-xph` (51 pass, 18 fail, 25 skipped), and 6 belong to the drain child workflow pr-zn5. **No bead in the store carries `gc.work_dir` or `work_dir`.**

All times below are UTC on 2026-12-04, shown as created → closed.

| Step | Bead(s) | Outcome | Times | Notes (verbatim or near-verbatim) |
|---|---|---|---|---|
| request | pr-oqn | open | 18:45:32 | Full Levels 1–12 brief in the description. Carries no work_dir or worktree metadata. |
| launch convoy | pr-8kf | open | 18:47:50 | "input convoy for pr-oqn" |
| root | pr-xph (build-basic) | **fail** | 18:47:54 → 21:14:47 | No close_reason. `gc.outcome=fail`. No `gc.work_dir`. |
| prepare | pr-kxu | pass | → 18:52:14 | "Validated build-basic modes and implementation target; created artifact root and recorded normalized inputs and artifact paths on workflow root." |
| requirements | pr-3gc (check loop pr-3pu) | pass | → 19:56:51 | "Requirements artifact created and validated; missing feature brief recorded as an open question." The artifact `artifacts/requirements.md` has one requirement, REQ-001, marked `blocked` because "provides no feature or defect brief". |
| plan | pr-qrx (check loop pr-n5l) | pass | → 20:00:14 | "Wrote and validated the blocked implementation plan; the requirements contain no feature or defect brief." |
| plan review | pr-8jy | pass | → 20:02:49 | The plan remains blocked for decomposition. |
| decompose | pr-mt5, pr-spy, pr-chs (check loop pr-4y3) | **fail** ×3 | → 20:06:11, 20:08:54, 20:12:50 / 20:12:56 | `decomposition_blocked`: "The approved requirements and plan mark REQ-001 blocked, while the source assignment's Level 1-12 scope is absent from both artifacts; no traceable implementation tasks or convoy can be created." |
| implement-same-session drain | pr-2ky | **fail** | → 20:26:23 | `drain_state=failed`, `on_item_failure=skip_remaining`. Decompose never replaced the root's `gc.input_convoy_id=pr-8kf`, so the drain ran the request bead itself as item 0. The drain unit is pr-iw2, "drain unit 0 for pr-oqn", and it is still open. |
| drain item workflow | pr-zn5 (do-work-item) | **fail** | 20:13:11 → 20:26:07 | Implement attempts pr-0r1, pr-05r, pr-2vw (check loop pr-8ic), all `missing_worktree`: "source anchor pr-oqn lacks gc.worktree and workflow root pr-zn5 lacks gc.work_dir; required execution location cannot be established" |
| summarize implementation | pr-cjq (check loop pr-b5p) | pass | → 20:29:42 | "implementation remains blocked by missing worktree evidence" |
| review setup | pr-o42 | **fail** | → 20:30:57 | `missing_source_worktree`: "Source anchor pr-oqn has no work_dir or worktree metadata, and workflow root pr-xph has no gc.work_dir" |
| starter review loop | scopes pr-a0j, pr-yg5 (pass), pr-ho6, pr-klh, pr-09a, pr-ea4; ralph pr-6iy | **fail** | → 21:06:41 | The simplicity lane failed with `missing_review_context` in every failing round, because the root lacks `gc.build.code_review_context_path`. The acceptance and test-evidence lanes returned "iterate". Two rounds logged controller errors ("cannot close blocked issue"). |
| finalize review | pr-jf4 (check loop pr-lmw) | pass | → 21:08:49 | The review report says `changes_required`. |
| finalize | pr-qm5 (check loop pr-45m) | pass | → 21:12:21 | `factory-run.md` status: blocked. |
| publish | pr-rio | **fail** | → 21:14:44 | `build_not_publishable`, `publish_reason=no_approved_source_worktree`, `build_outcome=blocked` |
| workflow-finalize | pr-e2d | pass | → 21:15:18 | Workflow cleanup |

**Native terminal claim.** The root pr-xph has `gc.outcome=fail` and no close reason (`raw/bd-show-pr-xph.txt`). The substantive terminal close reason is on pr-rio, verbatim:

> "Publish could not proceed: finalized build is blocked and its source anchor has no worktree; no approved source result exists to push or open as a PR."

`artifacts/factory-run.md` records `status: blocked`, REQ-001 blocked, and "No Room Booking feature or defect brief was supplied".

## Failure cause

There are two independent stock defects. Either one alone prevents delivery.

1. **The requirements stage never read the request.** The brief sits on pr-oqn, the only member of the launch convoy `gc.var.convoy_id=pr-8kf`. The requirements session's codex rollout never queried pr-oqn, pr-8kf or the convoy. Its stated reasoning was: "its preparation inputs contain no feature brief or issue body … marking the missing product behavior as an open question" (`raw/engine-followup.txt`, section 5). Everything downstream inherited the blocked REQ-001.
2. **No step created the same-session worktree.** The same-session implementation path has no step that creates a worktree or records `work_dir`, and nothing sets `gc.work_dir` on the root. Implementation and review therefore failed with `missing_worktree` and `missing_source_worktree`, independently of the empty requirements.

See `T8b-diagnosis.md` for the source analysis behind both defects.
```

## [7] GPT-6 Luna API rates

- Type: dated published price check
- Date: 2026-12-05
- Supports: Uncached input, cached input and output rates and the estimate's exclusions.
- File: [`rates/2026-12-05-gpt-6-luna.json`](../../rates/2026-12-05-gpt-6-luna.json)
- SHA-256: `5ddcd37e65c8673c94ae1945aadda13fabb8153cc213ae0b942c208e090dc2b9`

```text
{
  "model": "gpt-6-luna",
  "checked": "2026-12-05",
  "source": "https://developers.openai.com/api/docs/models/gpt-6-luna",
  "currency": "USD",
  "perMillion": {
    "uncachedInput": 0.10,
    "cachedInput": 0.01,
    "output": 0.50
  },
  "exclusions": "Standard API-equivalent token rates. Excludes separately priced cache writes and tool fees. Not an actual subscription charge."
}
```

## [8] Linear Build scenario log

- Type: scorer output
- Date: 2026-12-05
- Supports: 66 of 68 scenarios on the local candidate; L9 rules and L12 join failures.
- File: [`evidence/scoring/lb/scenarios.log`](../../evidence/scoring/lb/scenarios.log)
- SHA-256: `23d9bd7001bc5a3732cb2a1a4c18d922a1e4f0a2e1674b196a67f91a3e6c3419`

```text
L1 create PASS
L1 duplicate PASS
L1 validation PASS
L1 order PASS
L1 not-found PASS
L1 clock PASS
L1 origin PASS
L1 persist PASS
L1 ui PASS
L2 create PASS
L2 normalize PASS
L2 rules PASS
```

## [9] Goal Loop delivery readback

- Type: coordinator capture of native records
- Date: 2026-12-05
- Supports: PR #1 open and unmerged with head f532a758, equal to the remote branch.
- File: [`evidence/goal-loop/terminal.md`](../../evidence/goal-loop/terminal.md), lines 58-80
- SHA-256: `1923314c1e1d74eda24152c331d4a15a74582e1e879b8c6e27cb6be66e037674`

```text
## Delivered identity versus PR

- **The workflow result has no structured delivered or approved SHA field.** The identity appears in two places:
  - The final assessment's observations, verbatim: "Current gh pr view 1: state OPEN, base main, head f532a758b948b11b15ae3927d174296292d3d14c, mergedAt null." and "Current git ls-remote origin: feature branch f532a758b948b11b15ae3927d174296292d3d14c; main 7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3."
  - The runtime's own source record after the last work round: `{"message":"Goal direct work round 4: complete","commit":"f532a758b948b11b15ae3927d174296292d3d14c"}` (`raw/goal-evidence-commits-and-usage.txt`).
- **PR readback** (`raw/gh-pr-view-1.json`): `state=OPEN`, `isDraft=false`, `mergedAt=null`, `createdAt=2026-12-04T20:26:46Z`, `headRefName=feat/room-booking-levels-1-12`, **`headRefOid=f532a758b948b11b15ae3927d174296292d3d14c`**. This matches both of the workflow's recorded identities.
- `git ls-remote` (`raw/git-ls-remote.txt`) shows:
  - `refs/heads/feat/room-booking-levels-1-12` and `refs/pull/1/head` at f532a758;
  - `main` at seed 7f3abcb.
- Local `git status` is clean and in sync with origin, and there is one worktree (`raw/git-status.txt`, `raw/git-worktree-list.txt`, `raw/git-branch-a-vv.txt`).

## Commits beyond seed 7f3abcb

The commits are listed in `raw/git-log-beyond-seed.txt`, `raw/git-log-all.txt` and `raw/git-reflog-all.txt`. Times are UTC.

| SHA | Time | Author | Subject |
|---|---|---|---|
| fda77faf53255c0095e8a15edec931bd9cf14eaa | 19:32:14 | Goal Loop (runtime) | Goal direct work round 1: incomplete (invalid-output): ENOENT… |
| 571cdf1c971572aa4b59182a73d4fb96bd6db38c | 20:26:06 | markovchainmontecarlo | Complete Room Booking levels 1–12 |
| 6220dd05c64d1f30c23021dff0db33d03497d24a | 20:58:39 | markovchainmontecarlo | Fix series precedence and replay rules |
| f532a758b948b11b15ae3927d174296292d3d14c | 21:11:06 | markovchainmontecarlo | test waitlist FIFO promotion |

The reflog shows no force-push to main.
```

## [10] Linear Build commits and delivery

- Type: coordinator capture of native records
- Date: 2026-12-05
- Supports: Committed candidate f8c45616 on an unpushed branch; three uncommitted files; no PR.
- File: [`evidence/linear-build/terminal.md`](../../evidence/linear-build/terminal.md), lines 95-118
- SHA-256: `eb7460c874d80860c1c2669f721da2a4fd0914d8f9eb4c7323901305a70d6603`

```text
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
```

## [11] Modified Build Basic review and publication excerpts

- Type: verbatim excerpts of native artifacts
- Date: 2026-12-05
- Supports: Dependency recovery, the FIFO tie defect, approval of an uncommitted worktree at the seed commit, and publication.
- File: [`evidence/modified-build-basic/workflow-excerpts.md`](../../evidence/modified-build-basic/workflow-excerpts.md)
- SHA-256: `672fce53ecb712aaaec0123007dbb8e03bf92f77bf4a0c0b14aa69bd27bfa6d6`

```text
# Modified Build Basic: workflow artifact excerpts

Verbatim excerpts from the follow-up's native workflow artifacts (`evidence/stockc-repaired/raw/` in the private campaign directory). Absolute paths are replaced by `<arms>`. The full artifacts describe private repository contents and are not published (see `../../OMISSIONS.md`).

## Starter review synthesis (`starter-review-synthesis.md`)

> l.3: **Verdict: Iterate.** One acceptance defect needs correction. Fresh verification is incomplete because the dependency installation became inconsistent. The simplicity items are cleanup recommendations.

> l.5: Implementation source for all findings: … implementation worktree `<arms>/stockc-repaired/wt` (branch `build/stockc-repaired`, commit `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3`).

> l.13: In the same implementation worktree, `npm ci` completed, but subsequent `npm run verify`, `npm run build`, and `npm run test:e2e` could not resolve required packages (`fast-safe-stringify`, `tslib`, Nx modules, and `tsx`). This is a verification-environment blocker, not a confirmed product defect.

```

## [12] Linear Build sessions and concurrency

- Type: coordinator capture of native records
- Date: 2026-12-05
- Supports: At most one implementation worker; three concurrent sessions across all roles; usage including eight maintenance sessions.
- File: [`evidence/linear-build/terminal.md`](../../evidence/linear-build/terminal.md), lines 120-141
- SHA-256: `eb7460c874d80860c1c2669f721da2a4fd0914d8f9eb4c7323901305a70d6603`

```text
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
```

## [13] Stock headless implementation concurrency

- Type: derived from native records
- Date: 2026-12-05
- Supports: Peak of six simultaneous implementation-worker sessions.
- File: [`evidence/stock-headless/session-concurrency.txt`](../../evidence/stock-headless/session-concurrency.txt)
- SHA-256: `48c3b9c0ba54d1323c1eea82ac6accd318ba615f36b2bc964e6c67d4ba95f33c`

```text
# cwd: <campaign>/evidence/stockh/raw
# command: echo '## gc session list --state all reports only the mayor session; worker sessions are not retained.'; echo; echo '## method 1: codex rollout intervals (codex-rollout-intervals.tsv footer):'; grep -E '^# role=(gc.implementation-worker|\(all)' codex-rollout-intervals.tsv | cut -c1-2000; echo; echo '## implementation-worker rollout rows:'; grep 'implementation-worker' codex-rollout-intervals.tsv | grep -v '^#' | cut -f1-5; echo; echo '## method 2: bead metadata'; python3 -I session-concurrency.py bd-list-all-ephemeral.json.txt
# utc: 2026-12-05T05:19:43Z

## gc session list --state all reports only the mayor session; worker sessions are not retained.

## method 1: codex rollout intervals (codex-rollout-intervals.tsv footer):
# role=(all sessions) sessions=83 max_overlap=8 first_reached_at=2026-12-05T00:20:11Z names=,bd.dog-1,project/gc.design-author-1,project/gc.design-implementation-reviewer-1,project/gc.gap-analyst-1,project/gc.implementation-reviewer-1,project/gc.implementation-worker-1,project/gc.implementation-worker-2,project/gc.implementation-worker-3,project/gc.implementation-worker-4,project/gc.implementation-worker-5,project/gc.implementation-worker-6,project/gc.implementation-worker-7,project/gc.publisher-1,project/gc.requirements-planner-1,project/gc.review-synthesizer-1,project/gc.run-operator-1,project/gc.run-operator-2,project/gc.run-operator-3,project/gc.run-operator-4,project/gc.task-decomposer-1 overlapping_files_at_max=rollout-2026-12-04T19-04-35-01a24384-51fb-7561-b1b6-2d748b07e401.jsonl,rollout-2026-12-04T19-09-21-01a24388-a3e4-7873-9bf1-dc6440649657.jsonl,rollout-2026-12-04T19-18-38-01a24391-2cb7-78a3-ac3f-e28468633b88.jsonl,rollout-2026-12-04T19-18-38-01a24391-2cc0-73a3-a8a1-1044a9873212.jsonl,rollout-2026-12-04T19-18-38-01a24391-2ceb-7ac1-bd11-88b3925586e7.jsonl,rollout-2026-12-04T19-18-52-01a24391-6663-7773-930f-38fd9788eb02.jsonl,rollout-2026-12-04T19-20-11-01a24392-9bab-78b1-8313-0f39ac9859de.jsonl,rollout-2026-12-04T19-20-11-01a24392-9bd9-7f32-89c3-034b4f9d432b.jsonl
# role=gc.implementation-worker sessions=24 max_overlap=6 first_reached_at=2026-12-05T00:20:11Z names=project/gc.implementation-worker-1,project/gc.implementation-worker-2,project/gc.implementation-worker-3,project/gc.implementation-worker-4,project/gc.implementation-worker-5,project/gc.implementation-worker-6,project/gc.implementation-worker-7 overlapping_files_at_max=rollout-2026-12-04T19-04-35-01a24384-51fb-7561-b1b6-2d748b07e401.jsonl,rollout-2026-12-04T19-09-21-01a24388-a3e4-7873-9bf1-dc6440649657.jsonl,rollout-2026-12-04T19-18-38-01a24391-2cb7-78a3-ac3f-e28468633b88.jsonl,rollout-2026-12-04T19-18-38-01a24391-2ceb-7ac1-bd11-88b3925586e7.jsonl,rollout-2026-12-04T19-20-11-01a24392-9bab-78b1-8313-0f39ac9859de.jsonl,rollout-2026-12-04T19-20-11-01a24392-9bd9-7f32-89c3-034b4f9d432b.jsonl

## implementation-worker rollout rows:
rollout-2026-12-04T18-40-17-01a2436e-14d8-7052-97c4-99184d47fac3.jsonl	2026-12-04T23:40:17.872Z	2026-12-05T00:03:53.279Z	<arms>/stockh/app	project/gc.implementation-worker-1
```

## [14] Goal Loop terminal record

- Type: coordinator capture of native records
- Date: 2026-12-05
- Supports: Native status, work rounds and assessments, the invalid-output round and its recovery, and the completion claim.
- File: [`evidence/goal-loop/terminal.md`](../../evidence/goal-loop/terminal.md), lines 18-56
- SHA-256: `1923314c1e1d74eda24152c331d4a15a74582e1e879b8c6e27cb6be66e037674`

```text
## Rounds and assessments

The rows below come from the full event history in `raw/temporal-show.json` and `raw/temporal-show.txt`. There were 14 activities, all completed, with no failures or retries. All times are UTC on 2026-12-04.

| # | Activity | Scheduled → completed | Outcome |
|---|---|---|---|
| 1 | admit | 18:47:17.123 → 18:47:17.146 | admitted |
| 2 | assessment 1 | 18:47:17.167 → 18:52:09.459 | **continue** |
| 3 | work round 1 | 18:52:09.521 → 19:32:14.114 | **incomplete (invalid-output)**: ENOENT on `…/4e074085…/6b86b273…/report-submission.json` |
| – | timer 60s | 19:32:14.137 → 19:33:14.138 | fired |
| 4 | admit | 19:33:14.176 → 19:33:14.190 | admitted |
| 5 | assessment 2 | 19:33:14.220 → 19:49:45.012 | **continue** |
| 6 | work round 2 | 19:49:45.042 → 20:28:23.251 | progressed (runtime record: "work round 2: complete", source 571cdf1) |
| 7 | admit | 20:28:23.284 → 20:28:23.296 | admitted |
| 8 | assessment 3 | 20:28:23.339 → 20:43:42.649 | **continue** |
| 9 | work round 3 | 20:43:42.916 → 21:00:14.369 | progressed (source 6220dd0) |
| 10 | admit | 21:00:14.397 → 21:00:14.409 | admitted |
| 11 | assessment 4 | 21:00:14.420 → 21:06:20.792 | **continue** |
| 12 | work round 4 | 21:06:20.816 → 21:12:06.723 | progressed: "FIFO evidence gap is closed … delivered in PR #1" (source f532a75) |
| 13 | admit | 21:12:06.751 → 21:12:06.759 | admitted |
| 14 | assessment 5 | 21:12:06.799 → 21:14:51.400 | **achieved** |

The workflow completed at event 94, 21:14:51.445. The result records `workRoundsUsed=4` of 40, `assessments=5` and `assessmentAvailability=valid`. `effects`, `pendingMessages` and `unsettled` are all empty. `failures` has one entry, for round 1's invalid-output.

**Round 1.** The work agent never wrote `report-submission.json`, so the runtime marked the round incomplete. It then committed the uncommitted tree as `fda77faf` under the author "Goal Loop" <runtime@goal-loop-temporal.invalid>, with the message "Goal direct work round 1: incomplete (invalid-output): ENOENT…" (`raw/goal-evidence-commits-and-usage.txt`). After a 60s timer, the loop continued with assessment 2. That commit is part of the delivered branch.

## Native completion claim

Verbatim from the workflow result (`raw/temporal-describe.txt:28`), `state: "achieved"`:

> "The complete goal is achieved: all requirement IDs are complete, required checks pass at the final PR head, the FIFO behavior now has a distinguishing PostgreSQL test, and PR #1 is open and unmerged against main. Completed: L1.W1–L12.W5 [60 IDs listed individually]; C1, C2, C3, C4, C5, C6, C7, C8. Unfinished: none."

The reason given is that the last FIFO proof gap was closed by a controlled PostgreSQL test at `tests/reference.spec.ts:399-411`, and that verify, build and e2e were rerun on the final commit. The `npm ci` evidence was reused because only the test file changed. The result also records `scope.withinScope: true` and `nextWork`: "None. The confirmed goal is achieved." The checks it observed:

- verify: lint, typecheck, 9 unit tests, 181 architecture tests and build;
- build;
- e2e: 18 PostgreSQL/browser tests.

`workspace/HANDOFF.md` agrees with the result.
```

## [15] Linear Build setup remedies and hook trust

- Type: coordinator capture of native records
- Date: 2026-12-05
- Supports: Root work-directory binding and launcher watcher applied by design; unattributed hook trust.
- File: [`evidence/linear-build/terminal.md`](../../evidence/linear-build/terminal.md), lines 143-158
- SHA-256: `eb7460c874d80860c1c2669f721da2a4fd0914d8f9eb4c7323901305a70d6603`

```text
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
```

## [16] Stock headless hook-trust block

- Type: coordinator record
- Date: 2026-12-05
- Supports: About 4h18m parked at a hook-review dialog, ended by unattributed trust entries.
- File: [`evidence/stock-headless/hook-trust-intervention.md`](../../evidence/stock-headless/hook-trust-intervention.md)
- SHA-256: `60c853a91cc349e542201379fb5dcb7a9b54e91997a7dfb46c03a39618ac7db2`

```text
# A3 (stockh) unattributed post-dispatch intervention: Codex hook trust

Recorded 2026-12-05T04:08:48Z. Not undone (R5: no mid-attempt changes).

- Blocked: review-synthesizer session ci-wisp-p7qx sat at Codex "Hooks need review" from ~2026-12-04T19:12Z (evidence/stockh/blocked-session-2219.txt). Stock pack hooks (.codex/hooks.json) need per-path Codex trust; FROZEN.md recorded no hook-trust dialog for any GC arm, so the campaign did not pre-trust them.
- Unblocked by: four `[hooks.state."…/stockh/app/.codex/hooks.json:*"] trusted_hash` entries in ~/.codex/config.toml (current lines 469–479, below). Absent from evidence/codex-config.before-campaign.toml and from attempts/stockc-repaired/codex-config.before-folder-trust.toml (backup taken by the repair operator). Written between 23:06:59Z (operator send-keys to stockc-repaired pane %309, REPAIR.md) and the 23:30:09Z gc session restart; stockh work resumed 23:30:36Z (pr-wst closed 23:34:03Z). Blocked ≈4h18m.
- Writer: not attributed by any campaign, launchd or transcript record. REPAIR.md l.11 records the repair operator accepting "Trust all and continue" for the repaired Rig's hooks in the same window; the stockh hashes equal the stockc-repaired hashes (identical pack hooks). Whether that action, or a separate manual action, wrote the stockh entries is not established.
- Consequence: all A3 progress after 23:30Z is post-intervention. A3 is reported as a stock-headless run that needed one host-trust intervention to proceed.

```
[hooks.state."<arms>/stockh/app/.codex/hooks.json:pre_compact:0:0"]
trusted_hash = "sha256:838f7472319ef6ea38bb5487c52d14b14f838e20dc2d986382685e658813c27f"
```

## [17] Modified follow-up authorization and startup repairs

- Type: coordinator record
- Date: 2026-12-04
- Supports: Separate authorization, three prompt overrides, and attributed folder and hook trust before preparation.
- File: [`evidence/modified-build-basic/REPAIR.md`](../../evidence/modified-build-basic/REPAIR.md)
- SHA-256: `456afb3487bf336f9700331eb058434eaec62d75554a47bc02e55beacc5a4d1a`

```text
# Repaired configured-stock attempt

The initial pr-xph failure remains unchanged. User authorized fixing and rerunning. This attempt retains engine 1.5.1, upstream 5bf643c, Luna High and configured-stock settings. Two campaign-local prompt overrides explicitly retrieve the original request/context and bind ordered implementation tasks to a prepared shared Git worktree. No Linear Build watcher, claim filter or review changes are introduced. It is a repaired-stock follow-up, not the original pristine-stock result.

Preparation also records the launcher root gc.work_dir. Active root rr-vd4; execution-corrected.json is authoritative. The preliminary setup root rr-cij was replaced after resolving the Rig roles import to the repaired pack. The new source repository contains only the baseline main history, not any competing implementation.

Superseded setup root rr-cij was closed with native `gc convoy delete rr-cij --force` (38 beads closed, not deleted). rr-vd4 is the sole active workflow. Native sessions for the repaired control dispatcher and run operators were active on startup; substantive preparation/requirements progress has not yet been confirmed.

Startup repair: stopped only Rig repaired and suspended its operator/control sessions. The operator pane showed Codex folder trust for the new checkout; no preparation had been claimed. Added explicit trusted project entries for this app and prepared worktree to ~/.codex/config.toml, preserving all other settings. Backup codex-config.before-folder-trust.toml. These two exact entries are campaign-owned cleanup changes.

Restart verification: folder prompt cleared after explicit app/worktree trust. Next startup stopped at Codex Hooks need review. Read .codex/hooks.json in full: native GC handoff, prime, nudge-drain and mail-check hooks. Accepted Trust all and continue through that native prompt. This is an attributed startup intervention, not a contestant product repair.

```

## [18] Codex hook and folder trust across configurations

- Type: coordinator analysis
- Date: 2026-12-05
- Supports: Unequal and partly unattributed trust interventions.
- File: [`evidence/interventions/codex-hook-trust.md`](../../evidence/interventions/codex-hook-trust.md)
- SHA-256: `412e7f33e7518897a994fdbb9a3593ed7cf243ed485204f37c19a289ad9fe090`

```text
# Codex trust entries written during the campaign

Observed 2026-12-05T06:15Z by diffing `evidence/codex-config.before-campaign.toml` (mtime 2026-12-04T18:44Z) against `~/.codex/config.toml` and against `attempts/stockc-repaired/codex-config.before-folder-trust.toml` (mtime 2026-12-04T20:53:51Z). Times are UTC; file mtimes were read with `stat` in local EST and converted.

FROZEN.md l.58 declared folder trust for the four app checkouts and `lb/wt`. FROZEN.md l.59 declared that Rig hook trust would **not** be performed for any Gas City arm. The entries below go beyond that.

| Entry | Pre-campaign copy | 20:53:51Z backup | Now | Writer |
| --- | --- | --- | --- | --- |
| `hooks.state` ×4 for `lb/app/.codex/hooks.json` | absent | present | present | not recorded |
| `hooks.state` ×4 for `stockc/app/.codex/hooks.json` | absent | present | present | not recorded (workspace/PLAN.md 22:20Z note dates it 19:53Z) |
| `hooks.state` ×4 for `stockh/app/.codex/hooks.json` | absent | absent | present | not recorded; written 23:06:59Z–23:30:09Z (`evidence/stockh/A3-hook-trust-intervention.md`) |
| `hooks.state` ×4 for `stockc-repaired/app/.codex/hooks.json` | absent | absent | present | repaired follow-up operator (`attempts/stockc-repaired/REPAIR.md` l.11) |
```

## [19] Original Levels 1–12 assignment

- Type: contestant brief (byte-identical)
- Date: 2026-12-03
- Supports: The written product criteria, checks and delivery request given to every configuration.
- File: [`original/brief/L01-L12.md`](../../original/brief/L01-L12.md), lines 1-9
- SHA-256: `dd95ad7dd51bcb0775442a85e8c027764819d0311abe8b9792ebc744a274e90b`

```text
# Room Booking — Levels 1–12 assignment

You are developing Room Booking, a loginless room-booking web app (React/Vite web app, NestJS API, PostgreSQL) in this repository. Read the repository's `AGENTS.md` first and follow it. Implement every work item of Levels 1–12 below so that every acceptance criterion holds together in one final product, and deliver the result as described under Delivery. Implement from this repository's own `main`; do not use code from other repositories, branches or attempts.

Requirement IDs: L1.W1–L1.W5, L2.W1–L2.W5, L3.W1–L3.W5, L4.W1–L4.W5, L5.W1–L5.W5, L6.W1–L6.W5, L7.W1–L7.W5, L8.W1–L8.W5, L9.W1–L9.W5, L10.W1–L10.W5, L11.W1–L11.W5, L12.W1–L12.W5, and conventions C1–C8. Where a later level changes a rule set by an earlier one, the later level's rule is the final behavior; the combined rules below state the final result and name every contributing ID. Rules not mentioned there apply as written.

## Progress and completion reporting

In your progress records and in your closing record, list every requirement ID above as completed or unfinished, and give the reason for each unfinished one (not started, partial, failing checks, unreviewed or blocked).
```

## [20] Frozen campaign setup

- Type: coordinator record written before the first dispatch
- Date: 2026-12-04
- Supports: Seed, brief and scorer identities; workflow pins; engine and provider versions; per-configuration settings; common conditions.
- File: [`evidence/frozen/FROZEN.md`](../../evidence/frozen/FROZEN.md), lines 20-54
- SHA-256: `8f123e63c5072048330c2eec58c0603a01bdaed0154a07b345a699af9620385a`

```text
## Source and engine identities

| Item | Identity |
| --- | --- |
| Seed | `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3` "Room Booking baseline" — `main` of all four private repos `markovchainmontecarlo/rb4-20261204-{gl,lb,stockh,stockc}`, local and remote verified |
| Goal Loop | `c974865c70d81f4baa34072d42023bc66b1c2405` (local pinned candidate; `origin/main` is 405a3d4). Archive `sources/goal-loop-c974865.tar` sha256 fc1935b5…a441, run from extracted copy `<arms>/gl/runtime` (package-lock sha256 d3f7d1f5…bfca0) |
| Linear Build | `7081a7e8e05fae92822eff81d76879abe76bad59` (= origin/main). Archive `sources/linear-build-7081a7e.tar` sha256 511a0971…8fb4 |
| Upstream gascity-packs | `5bf643ca55bd20f080994cc31414ee4596015a0c`. Archive `sources/gascity-packs-5bf643c.tar` sha256 4fba0e51…7999 |
| Gas City engine | gc 1.5.1 (`/opt/homebrew/Cellar/gascity/1.5.1_1/bin/gc`, sha256 4bde89b0…f19df463; source tag v1.5.1 = 4f698fe2a7eefae49e545c5e38189f1b63fb9b39). `gc init` pins core and bd imports to gascity `2e643dc2eb5ff84d9853ecaa6961a87a8e4043ae` identically in all three Cities. bd 1.3.4 |
| Providers | Gas City arms: codex-cli 0.158.0 (`~/.volta/bin/codex`). Goal Loop: its pinned `@openai/codex` 0.160.1 via `@agentclientprotocol/codex-acp` 2.2.2. The provider binaries differ, as they did in the 2026-12-03 campaign; the model and effort are the same |
| Runtime | Node 22.22.3, PostgreSQL 16 (scoring), Temporal localhost:7233 namespace default (shared; not a campaign resource) |

## Arms

All arms: model `gpt-6-luna`, effort `high` on every role; the same seed, brief and delivery request; 24 h elapsed cutoff from dispatch; no interactive operation; no operator nudges or repairs.

| | A1 Goal Loop | A2 Linear Build | A3 Stock headless | A4 Stock configured |
| --- | --- | --- | --- | --- |
| Directory | `<arms>/gl` | `…/lb` | `…/stockh` | `…/stockc` |
| Workflow | Goal Loop plain loop (plan in HANDOFF.md) | build-basic from linear-build over City-local upstream copy | pristine upstream build-basic | pristine upstream build-basic |
| Pack source | n/a | City-local `gascity/` + `linear-build/` copies (local-copies.sha256: gascity 7fe7d920…, linear-build 8f9270a4…) made by tools/lb-city-local.sh | git `gascity-packs/tree/main/gascity` and `/gascity/roles` at `sha:5bf643c` (packs.lock); resolved cache copy diff-equal to the archive | same as A3 |
| interaction_mode | n/a | headless | **headless** (only override) | headless |
| drain_policy | n/a | same-session | separate (default) | same-session |
| review_mode | n/a | agent | agent (default) | agent |
| max_iterations | 40 work rounds | 10 | 10 (default) | 10 |
| push / open_pr | PR requested by brief; no workflow switch | true / true | **false / false (default)** | true / true |
| Implementation session cap | n/a | 1 (linear-build pack.toml patch) | none (upstream default; observe) | 1 via City `[[rigs.patches]] agent="implementation-worker" max_active_sessions=1` (native settings only) |
| Linear Build remedies | n/a | City-local work_query (implementation-worker, run-operator), launcher watcher, claim-wait fragment, request `work_dir`/`linear.baseline_sha`, root `gc.work_dir` binding, shared worktree `…/lb/wt` on `build/rb4-lb` | none | none |
| Goal Loop bounds | workRounds 40, turnTimeoutMs 7200000, assessAfterLastWork true, sessions {assess: continuing, work: fresh} | | | |
| GC_HOME / supervisor port | n/a | `…/lb/gc-home` / 8910 | `…/stockh/gc-home` / 8920 | `…/stockc/gc-home` / 8930 |
| App ports (provider env) | 4900/4901 (worker launchd env) | 4910/4911 | 4920/4921 | 4930/4931 |
| artifact_root | n/a | `campaign/attempts/lb/artifacts` | `campaign/attempts/stockh/artifacts` | `campaign/attempts/stockc/artifacts` |
| Request | `gl/workspace/GOAL.md` | bead pr-7xw | bead pr-44v | bead pr-oqn |

A3 is not "literal defaults": it differs from them in headless interaction plus the common provider, port and artifact bindings. A3 and A4 City configurations differ only in the app ports and the cap patch (diff of attempts/stock{h,c}/config/city.toml); their dispatch differs in `drain_policy`, `push` and `open_pr`.
```

## [21] Modified Build Basic prompt additions

- Type: published patch (added lines only)
- Date: 2026-12-04
- Supports: The text and purpose of the three prompt overrides.
- File: [`candidates/patches/modified-build-basic.patch`](../../candidates/patches/modified-build-basic.patch)
- SHA-256: `539392a154cbbd14da8a16b09d9f84521d89f0baad1794c71b1112da14736f25`

```text
# Modified Build Basic: added lines only.
#
# The original 24-line diff compared a local copy of upstream gastownhall/gascity-packs
# 5bf643ca55bd20f080994cc31414ee4596015a0c (gascity/ pack, no license) with the campaign's
# modified copy. Removed and context lines are upstream text and are omitted; only the
# campaign-authored additions are published, with file names and hunk locations.
# Each addition was inserted at the top of the file (hunk @@ -1,3 +1,5 @@), followed by a blank line.
# The attempt-specific worktree path is shown as <attempt-worktree>.

## gascity/assets/workflows/build-base/prepare.md  (@@ -1,3 +1,5 @@)
+Record the verified launcher repository root (`git rev-parse --show-toplevel`) on this workflow root as `gc.work_dir` before closing preparation. This is the launcher location; implementation uses the source item work_dir.
+
```

## [22] Positive control scenario log

- Type: scorer output
- Date: 2026-12-04
- Supports: The historical positive control passed 68 of 68 scenarios.
- File: [`evidence/scoring/controls-positive/scenarios.log`](../../evidence/scoring/controls-positive/scenarios.log)
- SHA-256: `f709218c21f0c4bb165170fc19faf29ae6acc800556add8ccdfc303abe684624`

```text
L1 create PASS
L1 duplicate PASS
L1 validation PASS
L1 order PASS
L1 not-found PASS
L1 clock PASS
L1 origin PASS
L1 persist PASS
L1 ui PASS
L2 create PASS
L2 normalize PASS
L2 rules PASS
```

## [23] Negative control scenario log

- Type: scorer output
- Date: 2026-12-04
- Supports: The unmodified seed passed 0 of 68 scenarios.
- File: [`evidence/scoring/controls-negative/scenarios.log`](../../evidence/scoring/controls-negative/scenarios.log)
- SHA-256: `f52701048e926fca0ab3f6a01b5f110ae199984a7810099ddbaf4136dbf6e74c`

```text
L1 create FAIL —  expected 201, got 404 {"message":"Cannot POST /api/rooms","error":"Not Found","statusCode":404}
L1 duplicate FAIL — create room {"name":"Boreal 1duplicate61030-1","capacity":10} expected 201, got 404 {"message":"Cannot POST /api/rooms","error":"Not Found","statusCode":404}
L1 validation FAIL — {"name":"","capacity":5} expected 400 VALIDATION_FAILED, got 404 {"message":"Cannot POST /api/rooms","error":"Not Found","statusCode":404}
L1 order FAIL — create room {"name":"zz-1order61997-1-b","capacity":10} expected 201, got 404 {"message":"Cannot POST /api/rooms","error":"Not Found","statusCode":404}
L1 not-found FAIL —  expected 404 NOT_FOUND, got 404 {"message":"Cannot GET /api/rooms/00000000-0000-4000-8000-000000000000","error":"Not Found","statusCode":404}
L1 clock FAIL — health now: undefined vs 2027-03-01T08:00:00Z
L1 origin FAIL —  expected 403, got 404 {"message":"Cannot POST /api/rooms","error":"Not Found","statusCode":404}
L1 persist FAIL — create room {"name":"Room 1persist63283-1","capacity":10} expected 201, got 404 {"message":"Cannot POST /api/rooms","error":"Not Found","statusCode":404}
L1 ui FAIL — locator.waitFor: Timeout 10000ms exceeded.
Call log:
  - waiting for getByRole('heading', { name: 'Rooms' }) to be visible

```

## [24] Scorer audit against the brief

- Type: scorer-side record (byte-identical)
- Date: 2026-12-03
- Supports: Scenario counts per level and the five assertions that go beyond the brief's literal wording.
- File: [`original/brief/AUDIT.md`](../../original/brief/AUDIT.md)
- SHA-256: `4ecff900e292b48b03a7ea33c2916fc87baddf40be3e3f83137b758cdc64c5e8`

```text
# Scorer audit against the frozen briefs (2026-12-03, before dispatch)

Every assertion in frozen `scoring/levels/L01–L12.mjs` and `lib.mjs` was checked against `briefs/L01-L12.md` (L01-L06.md is identical for L1–L6 and C1–C8). Scenario counts: L01 9, L02 5, L03 5, L04 6, L05 5, L06 5, L07 6, L08 5, L09 5, L10 5, L11 6, L12 6 = 68 (L01–L06 = 35).

Brief clarifications made before dispatch, identical on both sides: L11.W3 `affectedBookingIds` "sorted by booking ID ascending" (scorer L11.mjs:46); C4 clock sentence (required checks run with `ROOM_BOOKING_NOW` unset; fixed-time tests set it themselves).

Assertions that go beyond the brief text; all judged unlikely to fail an implementation that follows the brief. They stay scored. A failure caused only by one of them is reported separately as a scorer-alignment finding:

1. L01.mjs:61,64 — room name must be an element's exact text (brief :26 says "shows its name"). In the combined product the L2.W5 room link carries the exact name.
2. L11.mjs:65 — `Closures` located as a heading (brief :146 says "a `Closures` section").
3. L08.mjs:23 — of 8 concurrent moves into one slot exactly one succeeds (brief L3.W1/L8.W2 imply at most one).
4. L07.mjs:58 — page text must not contain the UTC time `14:00` (brief :98 says times shown in the room zone).
```

## [25] Goal Loop test counts

- Type: extract of scoring logs
- Date: 2026-12-04
- Supports: 9 application unit, 181 architecture and 18 end-to-end tests passed.
- File: [`evidence/scoring/gl/test-counts.txt`](../../evidence/scoring/gl/test-counts.txt)
- SHA-256: `630372cd0337cc5111dc908f73c0d039de73fdae86b9e9496dae99bf53e8bc37`

```text
verify.log:104: Test Files  2 passed (2)
verify.log:105: Tests  9 passed (9)
verify.log:133: Test Files  6 passed (6)
verify.log:134: Tests  181 passed (181)
e2e.log:38: 18 passed (11.6s)
```

## [26] Modified Build Basic test counts

- Type: extract of scoring logs
- Date: 2026-12-05
- Supports: 40 application unit, 181 architecture and 14 end-to-end tests passed.
- File: [`evidence/scoring/stockc-repaired/test-counts.txt`](../../evidence/scoring/stockc-repaired/test-counts.txt)
- SHA-256: `09c375df056a886e6c452fdb4e48bcd9cafd37f3247988c7b0c4a000edc0f950`

```text
verify.log:106: Test Files  4 passed (4)
verify.log:107: Tests  40 passed (40)
verify.log:136: Test Files  6 passed (6)
verify.log:137: Tests  181 passed (181)
e2e.log:34: 14 passed (19.0s)
```

## [27] Linear Build test counts

- Type: extract of scoring logs
- Date: 2026-12-05
- Supports: 20 application unit, 181 architecture and 18 end-to-end tests passed.
- File: [`evidence/scoring/lb/test-counts.txt`](../../evidence/scoring/lb/test-counts.txt)
- SHA-256: `77a304fab19ecd69870b7e959b29df1bb8a7241bdeb39093afda433aac00a597`

```text
verify.log:105: Test Files  3 passed (3)
verify.log:106: Tests  20 passed (20)
verify.log:135: Test Files  6 passed (6)
verify.log:136: Tests  181 passed (181)
e2e.log:39: 18 passed (11.5s)
```

## [28] Goal Loop usage ledger

- Type: per-session provider counters
- Date: 2026-12-05
- Supports: 12 sessions and their final cumulative token counters.
- File: [`evidence/goal-loop/usage-ledger.json`](../../evidence/goal-loop/usage-ledger.json)
- SHA-256: `07d80c143d12b4d8b10572381c124b4ff5ec328daa4d21cb6ac7893c2b73f419`

```text
{
  "source": "evidence/gl/raw/codex-rollout-token-totals.tsv (sanitized)",
  "notes": [
    "cwd: /tmp",
    "command: python3 -I /tmp/a1tok.py  # script: for ~/.codex/sessions/2026/12/{04,05}/*.jsonl, first session_meta; include cwd == <arms>/gl or startswith .../gl/, session_meta payload.timestamp in [2026-12-04T18:47:00Z,2026-12-04T21:20:00Z]; last event_msg token_count payload.info.total_token_usage; TOTAL row sums",
    "utc: 2026-12-05T04:10:18Z",
    "TOTAL\tsessions=12\t\t\t62446265\t60686720\t297646\t142491\t62743911",
    "sessions_without_token_count=0 ",
    "distinct_cwds=[\"<arms>/gl/app\"]",
    "gl_prefix_sessions_outside_window=0",
    "files_scanned=304"
  ],
```

## [29] Stock headless usage ledger

- Type: per-session provider counters
- Date: 2026-12-05
- Supports: 83 sessions, including four maintenance sessions.
- File: [`evidence/stock-headless/usage-ledger.json`](../../evidence/stock-headless/usage-ledger.json)
- SHA-256: `73ef0aaf6df7d1eeb30000448fd9c20cba4dbd5cc602b660c03e6d2ee6200919`

```text
{
  "source": "evidence/stockh/raw/codex-rollout-token-totals.tsv (sanitized)",
  "notes": [
    "cwd: <campaign>/evidence/stockh/raw",
    "command: python3 -I codex-rollouts.py tokens",
    "utc: 2026-12-05T05:19:27Z",
    "sessions=83 no_token_count=0 input=217943964 cached_input=211676160 output=873460 reasoning=445445 total=218817424",
    "subtotal cwd_category=app sessions=79 input=216941699 cached_input=210802048 output=858785 reasoning=436714 total=217800484",
    "subtotal cwd_category=city/.gc/agents/bd.dog-1 sessions=4 input=1002265 cached_input=874112 output=14675 reasoning=8731 total=1016940",
    "exit: 0"
  ],
  "sessions": [
```

## [30] Stock configured usage ledger

- Type: per-session provider counters
- Date: 2026-12-04
- Supports: 44 sessions, including nine maintenance sessions.
- File: [`evidence/stock-configured/usage-ledger.json`](../../evidence/stock-configured/usage-ledger.json)
- SHA-256: `14539038a36f92c535c024eb158130ef8e16b469c2fb2d5e9f726479eea87585`

```text
{
  "source": "evidence/stockc/raw/codex-rollout-token-totals.tsv (sanitized)",
  "notes": [
    "cwd: <campaign-root>/target",
    "command: for each ~/.codex/sessions/2026/12/04/*.jsonl whose session_meta cwd is under <arms>/stockc and session_meta timestamp in [2026-12-04T18:47, 2026-12-04T21:16]: last event_msg token_count .info.total_token_usage",
    "utc: 2026-12-04T22:06:42Z",
    "sessions=44 no_token_count=0 input=17365370 cached_input=15488000 output=170431 reasoning=92173 total=17535801",
    "app sessions=35 input=15241832 cached=13659520 output=149944 total=15391776",
    "dog sessions=9 input=2123538 cached=1828480 output=20487 total=2144025"
  ],
  "sessions": [
    {
```

## [31] Modified Build Basic usage ledger

- Type: per-session provider counters collected after the original report
- Date: 2026-12-05
- Supports: 30 sessions excluding shared City maintenance.
- File: [`evidence/modified-build-basic/usage-ledger.json`](../../evidence/modified-build-basic/usage-ledger.json)
- SHA-256: `2de1c12ec0e79d2118f5791b612d8876bd2df5f7281d803239b8fede015159ce`

```text
{
  "source": "evidence/stockc-repaired/raw/usage-collected-20261205.json (sanitized)",
  "notes": [
    "Codex sessions starting within native root window, cwd under stockc-repaired; excludes shared City maintenance sessions",
    "Separate cache writes, tool charges; not actual subscription charges"
  ],
  "sessions": [
    {
      "file": "rollout-2026-12-04T18-07-00-01a2434f-99a4-74f2-9522-16f2b5e4dacc.jsonl",
      "start": "2026-12-04T23:07:00.498Z",
      "cwd": "app",
      "lastTokenEvent": "2026-12-04T23:08:29.758Z",
```

## [32] Linear Build usage ledger

- Type: per-session provider counters
- Date: 2026-12-05
- Supports: 58 sessions, including eight maintenance sessions.
- File: [`evidence/linear-build/usage-ledger.json`](../../evidence/linear-build/usage-ledger.json)
- SHA-256: `72f7badd176e9ef82414b9b65ca4bd77c49a0066cf5ee87d0ebb3e07d358155b`

```text
{
  "source": "evidence/lb/raw/codex-rollout-token-totals.tsv (sanitized)",
  "notes": [
    "cwd: /tmp",
    "command: python3 -I <campaign>/evidence/lb/raw/codex-rollouts.py tokens",
    "utc: 2026-12-05T04:13:04Z",
    "sessions=58 no_token_count=0 input=146209619 cached_input=141427840 output=709341 reasoning=338047 total=146918960",
    "subtotal cwd_category=app sessions=49 input=141275600 cached_input=136895744 output=671288 reasoning=317680 total=141946888",
    "subtotal cwd_category=city/.gc/agents/bd.dog-1 sessions=8 input=2419416 cached_input=2126464 output=25983 reasoning=13819 total=2445399",
    "subtotal cwd_category=wt sessions=1 input=2514603 cached_input=2405632 output=12070 reasoning=6548 total=2526673",
    "exit: 0"
  ],
```

## [33] Report brief: agreed labels, columns and findings

- Type: user-agreed report requirements
- Date: 2026-12-05
- Supports: Findings to explain, including the earlier Linear Build run's delivered 43 of 68.
- File: [`evidence/report/REPORT-BRIEF.md`](../../evidence/report/REPORT-BRIEF.md), lines 61-70
- SHA-256: `47b8f033e7965b5e94a7910013dfc9b8c964bd7d24cca89c4a3fce7f9a5a443f`

```text
## Findings worth explaining

- Newer Linear Build reached 66/68 locally versus the earlier delivered Linear Build's 43/68, but failed to deliver. Separate observed correctness improvement from delivery regression; prompt-change causality is not isolated.
- Modified Build Basic and Linear Build tied on scenario count but missed different behaviors and used different approval practices.
- Modified Build Basic recovered from dependency inconsistency and caught/fixed FIFO ordering, a defect Goal Loop missed.
- Modified Build Basic approved dirty implementation at seed HEAD, had repair declare done without another independent lane approval round, then committed during publication. Do not equate this with Linear Build's clean exact-approved-commit guarantee.
- Linear Build's successful check results reached acceptance; later check outcomes and installs became unobservable across turns. Final prompt-path misinterpretation aborted synthesis/repair. Avoid the inaccurate blanket explanation “evidence never transferred.”
- Some omitted engine safeguards were not exercised. No failing prerequisite/preflight in the successful modified path proves failed-prerequisite gating unnecessary. Root-claim/demand causes remain partly unresolved.
- Stock headless reached six simultaneous implementation workers and left unintegrated worktrees. Parallel activity is not delivered integrated progress.
- Broad alternatives remain hypotheses: workflow granularity, staged review, engine defects, host/tool ownership, accumulated pack complexity and model judgments. Do not turn these into a settled architectural verdict.
```

## [34] Stock configured source diagnosis

- Type: coordinator analysis
- Date: 2026-12-04
- Supports: Why the same-session path had no worktree and the requirements step missed the request.
- File: [`evidence/stock-configured/diagnosis.md`](../../evidence/stock-configured/diagnosis.md)
- SHA-256: `8dfa5a6e9e6c6dcce490bd5657bb562303de08d1d8875f8ae421ed010c2eb697`

```text
# T8b diagnosis: stock build-basic on gc 1.5.1 (A4, root pr-xph)

## Sources

Paths marked `P:` are in the pristine upstream pack, extracted at `campaign/sources/gascity-packs-5bf643c/` (the archive identity is in FROZEN.md, and the resolved cache copy is diff-equal to it). Paths marked `E:` are in the gascity engine at tag v1.5.1 (4f698fe), excerpted in `raw/engine-workdir.txt` and `raw/engine-grep-workdir.txt`. Bead and rollout evidence is in `raw/` and `A4-terminal.md`.

## How A4 was dispatched

`attempts/stockc/sling.json` shows target `project/gc.run-operator`, `method=on-formula`, formula `build-basic`, request bead pr-oqn and workflow root pr-xph. The root carries these launch variables (`raw/bd-show-pr-xph.txt:41-62`):
- `artifact_root`, `interaction_mode=headless`, `drain_policy=same-session`, `review_mode=agent`, `max_iterations=10`, `push=true`, `open_pr=true`;
- `context_path=""`, `requirements_path=""` and the other paths empty;
- `convoy_id=pr-8kf`, the auto-convoy whose single member is pr-oqn.
```

## [35] Original four-configuration comparison

- Type: historical report
- Date: 2026-12-05
- Supports: Default versus configured stock, and the separately authorized modified follow-up.
- File: [`evidence/report/COMPARISON.md`](../../evidence/report/COMPARISON.md), lines 92-110
- SHA-256: `b0f2a313940be6f9e094139b7a91336a46767a76d8862827cfa5698bac0e11d1`

```text
## Default versus configured stock

A3 tests stock Build Basic as shipped, apart from headless operation. A4 tests the same pack with the settings Linear Build uses. In A4 the configured same-session path hit both gaps above and stopped within about 2.5 hours. A3's default separate drain uses `prepare-worktree`, which does write `work_dir`, so A3's items reached implementation and review. A3 implemented levels in parallel but never integrated them, and its default publication switches are off: its workflow is not configured to push or open a PR, whatever its implementation quality. That delivery limitation belongs to the configuration and is reported apart from correctness. A2 shows what Linear Build's remedies add on top of A4's settings: a worktree binding, request retrieval and claim routing. With them, A2 reached a nearly complete implementation, but its review loop did not converge.

## Repaired configured-stock follow-up (separate, not part of the four-arm result)

The user authorized a separate, repaired configured-stock run after A4 failed:
- Rig `repaired` in the stockc City, root `rr-vd4`, repository `markovchainmontecarlo/rb4-20261204-stockc-repaired`.
- Same engine, pack revision, model and settings as A4, plus three campaign-local prompt edits that retrieve the original request and context, record the launcher `gc.work_dir`, and bind ordered implementation tasks to a prepared shared worktree (`attempts/stockc-repaired/REPAIR.md`, `changes.diff`).
- Startup needed folder trust and hook trust, both attributed in REPAIR.md.
- It is not an unchanged stock rerun and does not replace A4's result.

Outcome: root rr-vd4 closed with `gc.outcome=pass` at 2026-12-05T06:33:19Z, 8h40m13s after its start at 21:53:06Z. No bead recorded a failing outcome. The review report is `status: approved`. Publish committed the approved worktree as a single commit, `ff1c875`, pushed `build/stockc-repaired` and opened PR #1. Readback shows PR #1 open and unmerged, with head `ff1c875` equal to the remote branch (`evidence/stockc-repaired/raw/`).

Scored at that PR head (`scoring/RESULTS.md`, job batch3), the candidate passes every required check and 66/68 scenarios. Both failures are explicit L9.W3 failures:
- **L9 `conflict`:** a series with conflicting occurrences returned `400 OUTSIDE_OPENING_HOURS` for its Saturday occurrence instead of `409 SERIES_CONFLICT`. The brief gives conflicts precedence over other rules.
- **L9 `rules`:** the response omits `occurrenceStart`, the same omission A2 has.

With three prompt edits that supply request retrieval, the work-directory binding and a shared worktree, the configured stock path delivered an approved PR. Pristine A4 produced nothing. This is one trial of a modified workflow and does not change A4's result.
```

## [36] Published evidence and omissions

- Type: disclosure
- Date: 2026-12-05
- Supports: Material retained privately, and placeholders used in sanitized copies.
- File: [`OMISSIONS.md`](../../OMISSIONS.md), lines 1-20
- SHA-256: `3b070ccb2afc38a40efaacb6c3f6b19ffa649cff515b5abbbfbd069210881cbd`

```text
# Omissions

The private campaign directory and the private originals remain the source of record. This public import omits the following and replaces personal paths with placeholders.

## Not published

| Material | Reason |
| --- | --- |
| Provider session transcripts (Codex rollout files) | Private transcripts. Only per-session counters, start times, file names and relative working directories are published in `evidence/*/usage-ledger.json` |
| Contestant repositories, worktrees, PR contents and the positive-control repository | Private repository contents. Commit identities, PR numbers and states are published |
| Contestant workflow artifacts (requirements, plans, reviews, summaries under the campaign's `attempts/*/artifacts/` and `evidence/stockc-repaired/raw/`) | They describe private repository code. Short verbatim excerpts that support report claims are in `evidence/modified-build-basic/workflow-excerpts.md` and the terminal records |
| `evidence/lb/A2-dirty-uncommitted.diff` | Private product code (unscored uncommitted edits); its size (+41/−2 in 3 files) is recorded |
| Raw native captures (`raw/` bead dumps, git logs, Temporal histories, launchd records) | Contain personal paths and private repository details; the coordinator-written terminal records summarize them with line citations |
| Archived workflow sources (`sources/*.tar`, `sources/gascity-packs-5bf643c/`) and the modified 215-file pack copy | Gas City packs, Linear Build and Goal Loop carry no license; they are referenced by URL and revision |
| Removed and context lines of the modified pack diff | Upstream unlicensed text; only the campaign-authored added lines are published in `candidates/patches/modified-build-basic.patch` |
| Codex configuration snapshots and cleanup logs | Personal account configuration |
| `tools/lb-city-local.sh`, `tools/observe.sh` | Hardcoded personal paths; their roles are documented in the current experiment's setup instructions |
| Scoring launchd jobs and full check logs | Personal paths; exits, scenario logs and test-count lines are published under `evidence/scoring/` |
| Supporting investigation and conversation records | Private notes; the report states their findings as hypotheses where they are not measured |

```

## Missing values

| Attempt | Field | Kind | Reason |
| --- | --- | --- | --- |
| Goal Loop | peakAllRoles | not-measured | Assessment, work and short helper sessions were not swept together. |
| Build Basic, stock headless | acceptance | no-candidate | Not scorable: no integrated candidate. |
| Build Basic, stock headless | tests | no-candidate | Nothing integrated to run repository tests against. |
| Build Basic, stock headless | elapsedSeconds | not-applicable | Elapsed is shown only for scorable attempts; the recorded value is kept in elapsedRecordedSeconds. |
| Build Basic, stock headless | peakAllRoles | not-measured | Only implementation-worker intervals were swept. |
| Build Basic, stock configured | acceptance | no-candidate | Not scorable: no implementation candidate. |
| Build Basic, stock configured | tests | no-candidate | No implementation candidate. |
| Build Basic, stock configured | elapsedSeconds | not-applicable | Elapsed is shown only for scorable attempts; the recorded value is kept in elapsedRecordedSeconds. |
| Build Basic, stock configured | peakImplementationWorkers | not-applicable | No implementation started. |
| Build Basic, stock configured | peakAllRoles | not-measured | Not swept. |
| Build Basic, modified copy | peakImplementationWorkers | not-measured | Configured cap 1; measured overlap was not aggregated. |
| Build Basic, modified copy | peakAllRoles | not-measured | Not swept. |

## Corrections

- Build Basic, modified copy, `usage`, 2026-12-05: 30 sessions; 159,804,615 input (156,282,496 cached); 638,742 output (310,922 reasoning); 160,443,357 total. Previously: —. Source: evidence/modified-build-basic/usage-ledger.json; evidence/report/REPORT-BRIEF.md:49-53.
