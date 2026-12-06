# T8b diagnosis: stock build-basic on gc 1.5.1 (A4, root pr-xph)

## Sources

Paths marked `P:` are in the pristine upstream pack, extracted at `campaign/sources/gascity-packs-5bf643c/` (the archive identity is in FROZEN.md, and the resolved cache copy is diff-equal to it). Paths marked `E:` are in the gascity engine at tag v1.5.1 (4f698fe), excerpted in `raw/engine-workdir.txt` and `raw/engine-grep-workdir.txt`. Bead and rollout evidence is in `raw/` and `A4-terminal.md`.

## How A4 was dispatched

`attempts/stockc/sling.json` shows target `project/gc.run-operator`, `method=on-formula`, formula `build-basic`, request bead pr-oqn and workflow root pr-xph. The root carries these launch variables (`raw/bd-show-pr-xph.txt:41-62`):
- `artifact_root`, `interaction_mode=headless`, `drain_policy=same-session`, `review_mode=agent`, `max_iterations=10`, `push=true`, `open_pr=true`;
- `context_path=""`, `requirements_path=""` and the other paths empty;
- `convoy_id=pr-8kf`, the auto-convoy whose single member is pr-oqn.

The exact command line was not preserved: `sling.stderr` is empty and no command log exists. These recorded values are equivalent to `gc sling gc.run-operator pr-oqn --on build-basic --var artifact_root=… --var interaction_mode=headless --var drain_policy=same-session --var review_mode=agent --var max_iterations=10 --var push=true --var open_pr=true`, run from rig `project`.

This matches the documented quick start: a bead describing the work, then `gc sling gc.run-operator <bead-id> --on build-basic --var artifact_root=…` (P:gascity/README.md:47-54). It also matches the documented launch variables (P:gascity/README.md:134-147) and the entrypoint table, where `build-basic` is the entrypoint for "a target bead containing an idea or request" (P:gascity/README.md:98).

## (a) Who sets `gc.work_dir` on the workflow root?

**Verdict:** setting `gc.work_dir` is not a dispatcher responsibility. No sling flag or variable exists for it, and the pack documentation never asks the dispatcher to set it. The pack's prompts assume the engine or the formula supplies it. On this path neither does, so this is a stock pack/engine defect, not a campaign omission.

**The pack treats `gc.work_dir` as an engine-provided "launcher rig root".** The pack prompts state the contract "`gc.work_dir` is the launcher rig root, not the implementation worktree":
- P:gascity/assets/workflows/do-work-item/implement-item.md:9-10;
- P:gascity/assets/workflows/build-basic-review/{target}.acceptance-review.md:17,26;
- P:gascity/assets/workflows/do-work/implement.md:28-29.

The prompts read it, for example at implement-item.md:61 ("read the launcher rig root from the workflow root bead's `gc.work_dir`") and setup-build-basic-review.md:17. No pack step writes `gc.work_dir`. The only work-dir write in the pack is `work_dir` on the source anchor, in the separate-drain `prepare-worktree` (P:gascity/assets/workflows/do-work/prepare-worktree.md:59-62).

**The dispatcher has no way to set it.** The README variables table has no work-dir variable (P:gascity/README.md:139-147). `--var` writes only `gc.var.*` keys (E:cmd/gc/cmd_sling.go:149, and the molecule writes them under prefix `gc.var.`, E:internal/molecule/molecule.go:1561). Neither sling nor molecule instantiation writes `gc.work_dir`: grepping cmd_sling*, internal/sling and internal/molecule finds work-dir references only as the command cwd (E:internal/sling/sling.go:117, E:internal/sling/sling_core.go:759).

**The engine can stamp the root only through a step, and it skips pool sessions.** `stampRunSessionIdentity` propagates a step's session work dir to the root through `stampRunRootFromStep(…, !sbInfo.PoolManaged, …)` (E:cmd/gc/build_desired_state.go:5336-5341). For a pool-managed session the root gains `gc.work_dir` only if it already carries a matching legacy `work_dir` (the ownership helper and stamp guard at about E:build_desired_state.go:5353-5393; those line numbers were derived from main at a constant 198-line offset, see `raw/engine-followup.txt` section 1). The rig's `gc.*` roles ran as pool slots, for example `project/gc.requirements-planner-1` and `project/gc.run-operator-1`. pr-xph ended with `gc.session_name` set and no work dir (`raw/bd-show-pr-xph.txt`).

**The engine stamps a claimed step from the session's checkout, but refuses the shared rig checkout.** Hook-claim stamping writes the session dir only when the store-head guard admits it (E:cmd/gc/cmd_hook_claim.go:1660-1669 and 1688-1695). A rig session running in the shared rig checkout is refused.

**The same-session path has no worktree preparation at all.**
- build-basic's `implement-same-session` drains `do-work-item` with `context="shared"` (P:gascity/formulas/build-basic.formula.toml:89-104).
- `do-work-item` has a single `implement-item` step and no `prepare-worktree` (P:gascity/formulas/do-work-item.formula.toml:26-30), unlike `do-work` (P:gascity/formulas/do-work.formula.toml:30-34).
- The prompts assume a shared worktree already exists: "Drain the approved decomposition in one shared worktree" (P:gascity/assets/workflows/build-basic/implement-same-session.md:3-4) and "Run inside an existing shared worktree lifecycle" (P:gascity/assets/workflows/do-work-item/implement-item.md:2).
- The engine's shared drain creates no worktree. It only copies an existing `gc.work_dir`/`work_dir` from the drain member onto item steps (E:internal/dispatch/drain.go:1561-1573), and adds session-affinity metadata (E:drain.go:1575-1587). pr-oqn had no such key, so pr-zn5 and its steps got none. The result was `missing_worktree` ×3 and then `missing_source_worktree` at review setup.

**The README caveat does not shift this to the dispatcher.** P:gascity/README.md:173-175 says to "Use `same-session` only when preserving one shared worktree and conversation is explicitly desired and core shared drain support is available". That makes same-session an explicit opt-in. It does not tell the dispatcher to create a worktree or set `gc.work_dir`, and `same-session` is a documented, declared value (P:gascity/formulas/build-basic.formula.toml:19; README:144). The campaign opted in deliberately, as its arm design states.

**Consequence for the campaign.** With the default `separate` drain policy, `do-work/prepare-worktree` would have created `worktrees/<anchor>` and recorded `work_dir` on the source anchor. A3 uses `separate` and is the relevant comparison. Separately, the validators that read the root's `gc.work_dir` (implement-item.md:61, summarize-implementation.md:75) would still lack it under pool sessions. That second gap is an engine/pack mismatch, also not a dispatcher input.

## (b) How is the requirements step supposed to get the request?

**Verdict:** the request was supplied in exactly the documented way, as the target bead pr-oqn wrapped in launch convoy `gc.var.convoy_id=pr-8kf`. The stock requirements prompt never tells the agent to read it. This is a stock prompt defect, not an omitted dispatch input.

**The documented input is the target bead.** README:47-54 and README:98 make "a target bead containing an idea or request" the input. Targeted formulas "take the core-injected reserved convoy target; they do not declare `issue`, `bead_id`, or `convoy_id` variables" (P:gascity/README.md:171-173). The pack itself says the launch convoy in `gc.var.convoy_id` "only carried the original workflow request" (P:gascity/assets/workflows/build-base/decompose.md:8-10). pr-xph has `gc.var.convoy_id=pr-8kf` and `gc.input_convoy_id=pr-8kf` (`raw/bd-show-pr-xph.txt:33,46`), and pr-8kf tracks pr-oqn as its only member (`raw/bd-show-pr-8kf.txt`).

**`context_path` was not required.** It is an "Optional source context bundle path", default empty (P:gascity/formulas/build-base.formula.toml:45-47). The build-basic quick start does not use it (README:52-53). Omitting it does not explain the failure: the brief was in the target bead.

**The requirements prompt does not say where the request lives.** P:gascity/assets/workflows/build-basic/requirements.md:1-75 covers the artifact path, schema and front matter. For the input it says only "Preserve the input target, normalize the artifact path" and to use the github-issue-fix `generate-requirements` expectations (requirements.md:40-42). It never names `gc.var.convoy_id`, the convoy members, or the target bead's description. The base contract says "Produce or reuse a requirements artifact" with no input source (P:gascity/assets/workflows/build-base/requirements.md:3). The prepare step lists launch inputs with no target or convoy entry (P:gascity/assets/workflows/build-base/prepare.md:6-27).

**The headless instruction made the empty artifact pass.** "record unresolved ambiguity in open questions instead of blocking" (requirements.md:60-63, 74) let a brief-less artifact validate as pass.

**The agent behaved exactly as the prompt allowed.** The prepare and requirements rollouts contain pr-8kf only in echoed root metadata. No command read pr-8kf, pr-oqn or the convoy, and pr-oqn appears 0 times. Quoted: "its preparation inputs contain no feature brief or issue body. The repository is clearly the target, so I'm grounding the artifact in Room Booking's documented product boundary and marking the missing product behavior as an open question" (`raw/engine-followup.txt` section 5). The decomposer later saw the assignment and flagged that "the source assignment's Level 1-12 scope is absent from both artifacts" (pr-mt5), which confirms the request was reachable from the molecule.

**There was a secondary effect at the drain.** Because decompose failed, it never replaced `gc.input_convoy_id=pr-8kf` with an implementation convoy (P:build-base/decompose.md:13-26). The same-session drain then ran the request bead pr-oqn itself as drain item 0 (pr-iw2, "drain unit 0 for pr-oqn"). That is why the implement failures name pr-oqn as the source anchor.

## About REPAIR.md

`attempts/stockc-repaired/REPAIR.md` claims two prompt overrides: one to retrieve the original request and context, and one to bind implementation to a prepared shared worktree, plus recording the root `gc.work_dir`. That claim is consistent with the two defects above. Each targets a gap that the pristine pack (requirements.md; do-work-item without prepare-worktree) and engine v1.5.1 (no root work-dir stamp for pool sessions, no shared-drain worktree) leave open. I did not evaluate the repaired run itself.
