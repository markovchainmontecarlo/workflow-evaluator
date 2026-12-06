# Modified Build Basic: workflow artifact excerpts

Verbatim excerpts from the follow-up's native workflow artifacts (`evidence/stockc-repaired/raw/` in the private campaign directory). Absolute paths are replaced by `<arms>`. The full artifacts describe private repository contents and are not published (see `../../OMISSIONS.md`).

## Starter review synthesis (`starter-review-synthesis.md`)

> l.3: **Verdict: Iterate.** One acceptance defect needs correction. Fresh verification is incomplete because the dependency installation became inconsistent. The simplicity items are cleanup recommendations.

> l.5: Implementation source for all findings: … implementation worktree `<arms>/stockc-repaired/wt` (branch `build/stockc-repaired`, commit `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3`).

> l.13: In the same implementation worktree, `npm ci` completed, but subsequent `npm run verify`, `npm run build`, and `npm run test:e2e` could not resolve required packages (`fast-safe-stringify`, `tslib`, Nx modules, and `tsx`). This is a verification-environment blocker, not a confirmed product defect.

## Acceptance review (`acceptance-review.md`)

> l.8: Branch and commit: `build/stockc-repaired`, `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3`

> l.17: The first end-to-end attempt stopped before tests because `node_modules/.bin/tsx` was absent. A clean `npm ci` restored the executable, after which the end-to-end command ran and exposed the acceptance failure below.

> l.25: … orders the queue by `joinedAt` and then random UUID. Entries inserted in the same second can have equal join timestamps, so the UUID tie-break can place the later entry first. The observed response demonstrates this violates the required queue order.

## Review report (`review-report.md`)

> front matter: `producer: {formula: build-basic-review, stage: review, attempt: 1}`, `status: approved`

> l.187: The earlier test-evidence review reported an inconsistent dependency installation. The later fix summary records a successful clean install and successful fresh verification after the fixes. The stale "Iterate" synthesis predates these repairs and is superseded by the fix summary and current source evidence.

> l.189: The reviewed source is `<arms>/stockc-repaired/wt`, branch `build/stockc-repaired`, HEAD `7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3`. The launcher checkout is not the implementation source. The working tree contains the implementation and review fixes recorded in the canonical summaries.

## Publish result (`publish-result.md`)

> The approved Room Booking source worktree was committed and pushed to `origin/build/stockc-repaired`. GitHub PR #1 is open and ready against `main`.

The approval therefore covered an uncommitted working tree at the seed commit; publication created the single commit `ff1c875` that was delivered and scored.
