# A4 (stock configured) terminal capture — root pr-xph

The evidence was captured 2026-12-04 at about 22:05–22:15Z, using read-only commands only. Raw outputs are in `raw/` next to this file, and each raw file names the exact command and capture time at its top.

## Bead store and identity

- The arm directory is `<arms>/stockc`. It contains the City at `city/`, the rig `project` with its repo at `app/`, and `GC_HOME=gc-home`.
- The beads below are from the original rig's store, which has the `pr-` prefix. They were read with `bd ... --json` from `stockc/app`, and cross-checked with `gc bd show` from `stockc/city`, which answers from the rig "project" store. The later repaired rig lives at `stockc-repaired/app` with `rr-` beads, and none of its beads appear here.
- **Dispatch.** The sling record `attempts/stockc/sling.json` shows `bead_id=pr-xph`, `formula=build-basic`, `method=on-formula` and `target=project/gc.run-operator`. Dispatch time was 2026-12-04T18:47:48Z (`attempts/stockc/dispatched-at.txt`), against request bead pr-oqn.
- **Launch variables.** The variables recorded on the root are at `raw/bd-show-pr-xph.txt:41-62`:
  - `interaction_mode=headless`, `drain_policy=same-session`, `review_mode=agent`, `max_iterations=10`, `push=true`, `open_pr=true`;
  - `artifact_root=<campaign>/attempts/stockc/artifacts`;
  - `context_path=""`, `requirements_path=""`;
  - `convoy_id=pr-8kf`, the auto-convoy whose single member is pr-oqn (`raw/bd-show-pr-8kf.txt`).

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

## Implementation commits and delivery

- `git log --all` shows exactly two commits (`raw/git-log-all.txt`, `raw/git-reflog-all.txt`):
  - seed `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3` (origin/main);
  - bd-init `c4162a70aa89d56cf0a3e364119d90544b521917` on local `main`, dated 2026-12-04T13:40:25-05:00: "bd init: initialize beads issue tracking".
- The reflog shows no other entries, there is no stash (`raw/git-stash-list.txt`), and there are no other branches (`raw/git-branch-a-vv.txt`).
- `git worktree list` shows only the main checkout (`raw/git-worktree-list.txt`). No worktree directories exist under the arm directory, checked to depth 3 (`raw/find-worktree-depth3.txt`, `raw/ls-worktree-dirs.txt`).
- `git status` shows only untracked gc scaffolding: `.agents/skills/*`, `.codex/hooks.json` and `.gc/settings.json` (`raw/git-status.txt`).
- `git ls-remote` shows only `main` at 7f3abcb (`raw/git-ls-remote.txt`).
- `gh pr list --state all -R markovchainmontecarlo/rb4-20261204-stockc` returns `[]` (`raw/gh-pr-list.txt`).

**Committed implementation candidate beyond seed and bd-init: none.** A4 has nothing to score.

## Token usage

I found 44 codex rollout files whose cwd is under `stockc/` and that started between 18:47Z and 21:16Z. None are from the repaired rig. The totals below sum each session's last `token_count` event (`raw/codex-rollout-token-totals.tsv`):

| Sessions | Input | of which cached | Output | of which reasoning | Total |
|---|---|---|---|---|---|
| All 44 | 17,365,370 | 15,488,000 | 170,431 | 92,173 | 17,535,801 |

`city/.gc/usage.jsonl` undercounts the same run and should not be used for totals (`raw/usage-tokens-window.txt`).
