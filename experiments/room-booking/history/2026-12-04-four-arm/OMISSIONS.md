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

## Placeholders in sanitized files

| Placeholder | Stands for |
| --- | --- |
| `<campaign>` | The private campaign directory |
| `<campaign-root>`, `<coordinator-workspace>` | The campaign's private goal directory and its coordinator workspace |
| `<frozen-scorer>` | The private directory holding the frozen scorer (published here as `original/scorer/`) |
| `<arms>` | The private directory holding the contestant checkouts |
| `<scoring-clones>` | The private directory of fresh scoring clones |
| `<private-goal-records>`, `<private-notes>`, `<private-investigation>`, `<projects>`, `<user>`, `~` | Other private locations |
| `<email>` | A personal email address |

`evidence/report/*.md` and `evidence/frozen/*` are sanitized copies; their line numbers match the originals except where a replacement shortened a line. The original brief, audit and scorer bundle are byte-identical.
