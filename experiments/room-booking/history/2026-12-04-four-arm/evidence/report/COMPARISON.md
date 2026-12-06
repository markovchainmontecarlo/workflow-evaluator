# Room Booking Levels 1–12: four-arm comparison

Each arm ran once, so differences between arms are observations from one trial each, not measured rates. Paths are relative to `campaign/` (`<campaign>`). The evidence index is `evidence/INDEX.md`.

## What was compared

All four arms got the same seed (`7f3abcb5`, "Room Booking baseline"), the same Levels 1–12 brief (`briefs/L01-L12.md`, sha256 dd95ad7d…), the same delivery request (one open, unmerged PR against `main`), and model `gpt-6-luna` at effort `high` in a fresh private repository. Their setups were frozen in `FROZEN.md` at 2026-12-04T18:46:58Z, before the first dispatch at 18:47:17Z (`FROZEN.sha256`).

| Arm | Orchestration | Workflow settings | Publication |
| --- | --- | --- | --- |
| A1 Goal Loop | Goal Loop `c974865` on Temporal | 40 work rounds, 2 h turns, fresh work sessions | PR requested by the brief |
| A2 Linear Build | gc 1.5.1, Linear Build `7081a7e` over upstream gascity-packs `5bf643c` | headless, same-session drain, agent review, 10 iterations, implementation-session cap 1, Linear Build remedies | push and open_pr on |
| A3 Stock headless | gc 1.5.1, pristine upstream Build Basic `5bf643c` | headless only; everything else at defaults (separate drain, agent review, 10 iterations, no session cap) | push and open_pr **off by default** |
| A4 Stock configured | gc 1.5.1, pristine upstream Build Basic `5bf643c` | the same settings as A2 (headless, same-session, agent, 10, cap 1 as a native City patch); no Linear Build prompts, formulas, watcher or claim filter | push and open_pr on |

A3 and A4 used the same engine, pack revision and prompts. Their configurations differ only in drain policy, publication switches and the session cap (FROZEN.md, Arms). A2 and A4 share settings, but A2 adds Linear Build's remedies. Product differences therefore reflect each whole workflow (prompts, formulas, remedies and settings together), not the orchestration engine alone. The provider binaries also differ: Goal Loop runs Codex 0.160.1 through codex-acp, while the Gas City arms run codex-cli 0.158.0 (FROZEN.md, Source and engine identities).

## Results

| | A1 Goal Loop | A2 Linear Build | A3 Stock headless | A4 Stock configured |
| --- | --- | --- | --- | --- |
| Native terminal claim | COMPLETED, `achieved`: "all requirement IDs are complete … PR #1 is open and unmerged" | root pr-19l closed `gc.outcome=fail` | root pr-c1q closed `gc.outcome=fail`; publish (disabled) recorded no-op: "Build result remains blocked per final report" | root pr-xph closed `gc.outcome=fail`; publish: "finalized build is blocked … no approved source result" |
| Delivery | PR #1 open, unmerged, head `f532a758` = remote branch | none: never approved, never pushed, no PR | none: publication off by default; remote has only `main`, no PR | none: remote has only `main`, no PR |
| Scored commit | `f532a758` (PR head) | `f8c45616`, local `build/rb4-lb` (undelivered, review rejected) | no integrated candidate: work split across 9 detached per-item worktrees, none containing the others | no candidate (only seed and bd-init) |
| npm ci / verify / build / e2e | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | — | — |
| Scenarios (of 68) | **67** | **66** | not scorable | not scorable |
| Explicit requirement failures | L12.W2 join-order promotion | L9.W3 `occurrenceStart` on rule failure; L12.W1 `position` in join response | not established: no integrated candidate | the whole brief (no implementation) |
| Elapsed, dispatch → native terminal | 2h27m34s (18:47:17Z → 21:14:51Z Temporal workflow close) | 7h25m27s (18:47:17Z → 02:12:44Z) | 10h22m35s (18:47:31Z → 05:10:06Z); 6h03m59s excluding the 19:12Z–23:30:36Z block | 2h26m59s (18:47:48Z → 21:14:47Z root close) |
| Interventions | none | Linear Build setup remedies, applied by design; unattributed hook trust, effect not established (below) | unattributed hook trust that ended a 4h18m block (below) | unattributed hook trust, no block observed (Disclosures) |
| Provider tokens (Codex rollouts) | 62,743,911 in 12 sessions | 146,918,960 in 58 sessions | 218,817,424 in 83 sessions | 17,535,801 in 44 sessions |

Controls ran through the same scorer: the positive control passed 68/68 and the negative control (the seed) passed 0/68 (`scoring/RESULTS.md`). These match the 2026-12-03 campaign, so the scorer discriminates.

Token totals sum the last cumulative `token_count` of each Codex session whose working directory is under the arm's directory and that started within the arm's run window. Most input tokens are cached input: A1 60.7M of 62.4M, A2 141.4M of 146.2M, A3 211.7M of 217.9M, A4 15.5M of 17.4M. Goal Loop records context-window occupancy, not consumption, so only the rollout totals are compared (`evidence/gl/A1-terminal.md`).

## Arm findings

### A1 Goal Loop: delivered, one explicit failure

Goal Loop used 4 of 40 work rounds and ran 5 assessments, deciding continue four times and then achieved (`evidence/gl/A1-terminal.md`). Work round 1 ended `incomplete (invalid-output)` because the round's `report-submission.json` was missing. The workflow continued on its own, and Goal Loop committed the round's leftover work as `fda77faf`, which is part of the PR. PR #1 is open and unmerged, and its head equals the commit the final assessment cites.

The single scenario failure is L12 `promote-many`. When a blocker is cancelled, the two waiting entries that now fit must be promoted in join order. Instead, the third entry was promoted and the first two stayed waiting (`scoring/gl/scenarios.log` l.65). Brief l.155 (L12.W2) requires "waiting entries for that room are considered in the order they joined", so this is an explicit requirement failure.

Root cause: the implementation orders by `joined_at, id` (`postgres-waitlist.ts` l.25/108). Under the scorer's fixed `ROOM_BOOKING_NOW`, every entry gets the same `joined_at`, so ties fall back to random UUID order. Goal Loop's own FIFO test (`tests/reference.spec.ts` l.399–411) writes distinct `joined_at` values into the database first and therefore cannot detect the tie. Its final achieved claim relied on that test. Its other L12 passes may also depend on UUID order; that is not established either way.

### A2 Linear Build: implementation nearly complete, never approved or delivered

The Linear Build molecule implemented all twelve levels in seven commits plus two review-fix commits on `build/rb4-lb`, with at most one implementation-worker session at a time (`evidence/lb/A2-terminal.md`). Starter review ran six rounds, and every round ended in `iterate` with approval moving between lanes. The recurring blocker was verification evidence that never settled: an architecture-plugin test failure in reviewers' `npm run verify` runs, plus verify runs whose exit was never observed.

In the final round, the acceptance reviewer looked for a prompt file named after `gc.implementation-worker`. The pack's prompt files are literally named `{target}.*.md` (`build-basic-review.formula.toml` l.43), and the earlier rounds had used that literal path successfully. The workflow reported this as "required acceptance review prompt file was missing at the resolved path" (pr-7x8). Review-finalize then failed with `changes_required` (pr-hiv), and Finalize refused three times because there was no approved SHA and the worktree was dirty (pr-ezu, pr-bk8, pr-5ht2). Publish never ran. This is product behavior and was recorded, not repaired.

Scored at its last committed head `f8c45616`, the candidate passes every required check and 66/68 scenarios (`scoring/RESULTS.md`).

- **L9 `rules`:** a series rejected for a non-conflict rule (`TOO_FAR_AHEAD`) omits `occurrenceStart`, which brief l.120 (L9.W3) requires.
- **L12 `join`:** the join response returns `position: null`, although brief l.154 (L12.W1) requires the position. The room waitlist listing returns positions correctly.

Three uncommitted tracked files (+41/−2, mostly tests) were left in the worktree. They are kept separately in `evidence/lb/A2-dirty-uncommitted.diff` and were not scored.

Linear Build's documented setup applies remedies at dispatch, and these are part of the arm's definition (FROZEN.md l.47, l.68):
- the root `gc.work_dir` binding, set by 18:48:28Z;
- the watcher `com.rb4-20261204.lb.watch`, which removed the `gc.routed_to` route from the root at 18:48:32Z and from seven do-work-item roots between 19:31Z and 22:21Z, then exited at 02:12:46Z.

Outside those remedies, four Codex `hooks.state` trust entries for `lb/app/.codex/hooks.json` were written to `~/.codex/config.toml` after dispatch and no later than 20:53:51Z. No campaign record names the writer, and FROZEN.md l.59 said no Gas City arm would get hook trust. No lb session was found parked at a hook-review dialog, so whether A2 would otherwise have blocked is not established (`evidence/codex-hook-trust.md`).

### A3 Stock headless: partial per-item work, no integrated candidate, not delivered

A3 ran with stock defaults apart from headless operation (`evidence/stockh/A3-terminal.md`). At about 19:12Z, the review-synthesizer session parked at Codex's interactive "Hooks need review" dialog for the stock pack's Rig hooks. FROZEN.md l.59 said no Gas City arm would get hook trust, but lb and stockc received unattributed hook trust entries by 20:53:51Z while stockh did not, so the arms were not treated equally (`evidence/codex-hook-trust.md`).

Between 23:06:59Z and 23:30:09Z, four `hooks.state` trust entries for `stockh/app/.codex/hooks.json` appeared in `~/.codex/config.toml`, and A3 resumed at 23:30:36Z. No campaign record attributes the write. In the same window the repaired follow-up's operator accepted "Trust all" for that Rig's identical hooks (`attempts/stockc-repaired/REPAIR.md` l.11). It is not established whether that action or a separate one trusted A3's hooks (`evidence/stockh/A3-hook-trust-intervention.md`). **Everything A3 did after 23:30Z is post-intervention.**

The default `separate` drain created one detached worktree per work item from the seed, with no session cap. Up to six implementation-worker sessions ran at once, around 00:20–00:40Z. Seven items committed level work: L1–4, L5+7, L6, L8, L9–10 (foundation only), L11 and L12. The frontend and integration items made no commits. No commit contains the others' work, and no branch, `approved_sha` or other native record names an integrated candidate.

Root pr-c1q closed `gc.outcome=fail` at 05:10:06Z. Several causes contributed:
- Three drain items failed on `gc.kind=workflow` latch claims.
- The frontend item found "only the health API and shell UI" in its worktree, because the backend work sat in other items' worktrees.
- Integration never ran because "required work items pr-zbf and pr-m0l remain open".
- Starter review iterated six times and stopped at the review loop's `gc.max_attempts=6`.

Publish was disabled by default and recorded a no-op ("Build result remains blocked per final report"). The remote has only `main`, and there is no PR.

With no single committed candidate, A3 was not scored. Assembling one from the per-item worktrees would have manufactured a candidate the workflow never produced. The per-item worktrees and their dirty files are preserved and tabulated in A3-terminal.md.

### A4 Stock configured: no implementation

Pristine Build Basic with A2's settings produced no implementation. Two independent stock behaviors each prevented one (`evidence/stockc/A4-terminal.md`, `evidence/stockc/T8b-diagnosis.md`):

- **The requirements step never read the request bead.** The brief sits on request bead pr-oqn, and the requirements step recorded "no feature or defect brief", so everything downstream was blocked.
- **The same-session drain had no worktree.** No step creates a worktree or sets `gc.work_dir` on that path, so implementation and review failed with `missing_worktree` and `missing_source_worktree`.

The sling interface has no variable for `gc.work_dir`, and the pack documents it as engine-provided. This is a stock pack/engine gap, not a dispatcher omission (T8b-diagnosis.md, section (a)).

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

## Disclosures

- Short names: `gl` is A1 Goal Loop, `lb` is A2 Linear Build, `stockh` is A3 stock headless and `stockc` is A4 stock configured; each names the arm's directory under `<arms>/`.
- Pre-dispatch local `bd init` commits sit on the Gas City arms' local `main` branches: lb `9e8529d`, stockh `856eac0`, stockc `c4162a7`. They are tracker scaffolding, not product code.
- The stockc City's `gc` import was repointed to the repaired pack at about 21:52Z, after pr-xph had closed. The frozen `attempts/stockc/config/*` files remain A4's configuration evidence.
- Codex hook trust entries for stockc were written without an attributed writer, no later than 20:53:51Z (workspace/PLAN.md's 22:20Z note dates them 19:53Z). This contradicts FROZEN.md l.59, which said no Gas City arm would get hook trust; stockh got none and stayed blocked. A4's failure came from the two stock gaps above, not from a hook dialog (`evidence/codex-hook-trust.md`).
- Folder trust was also added, without a record, for the Gas City Dolt-maintenance agent directories `lb/city/.gc/agents/bd.dog-1`, `stockh/city/.gc/agents/bd.dog-1` and `stockc/city/.gc/agents/bd.dog-{1,2}`. FROZEN.md l.58 declared only the app checkouts and `lb/wt`.
- The FROZEN stockc scorer port 4800 is held by an unrelated dev stack. A4 had no candidate, so it was not needed.
- `dispatched-at.txt` for A2 records 18:47:17Z; its root bead was created at 18:47:24Z. Elapsed times above run from the dispatch record.

## Resource cleanup

Done (`evidence/cleanup/cleanup.log`; scoring job bootouts in `scoring/jobs/batch1/cleanup.txt` and `scoring/jobs/batch2/cleanup.txt`):
- Goal Loop worker `com.rb4-20261204.gl.worker` booted out.
- The lb and stockh Cities stopped with `gc stop`, and their four bd Dolt servers stopped.
- Their supervisors `com.gascity.supervisor.gc-home-43ed92d6` and `…-eb86f185` booted out, and their LaunchAgent plists moved into `evidence/cleanup/launchagents/`.
- Linear Build watcher `com.rb4-20261204.lb.watch` and scoring jobs `score.batch1`, `score.batch2` and `score.batch3` booted out.
- After rr-vd4 closed, the stockc City stopped with `gc stop`, the Dolt servers for `stockc/city`, `stockc/app` and `stockc-repaired/app` stopped, and supervisor `com.gascity.supervisor.gc-home-456a5dda` booted out with its plist moved into `evidence/cleanup/launchagents/`. Readback found no campaign process left.
- All 82 campaign lines were removed from `~/.codex/config.toml`. Readback is identical to `evidence/codex-config.before-campaign.toml`; the pre-restore copy is `evidence/cleanup/codex-config.before-restore.toml`.

Preserved: all contestant repositories and worktrees (including `stockc-repaired/{app,wt}`), both PR #1s (gl and stockc-repaired), the scoring clones under `<scoring-clones>/` and all evidence.

Not touched, because they are not campaign resources: the user's `gc supervisor` (PID 887), Temporal on 7233, and unrelated dev stacks on ports 4741, 4750–4752 and 4800.
