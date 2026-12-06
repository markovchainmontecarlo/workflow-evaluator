# Executive report brief: Room Booking comparison

## Purpose

Explain correctness, delivery, elapsed time, resource use, recovery and interventions for the December 4 campaign. The report stands alone. Keep product-level observations distinct from engine-only claims. Include the latest compared configurations and preserve initial stock failures as evidence. Do not frame visual polish as an assignment criterion.

## Naming and configuration

Stock means unchanged product source, prompts and formulas; supported configuration settings may differ. Distinguish source customization from execution settings. Exact versions and Git revisions belong in technical provenance, not the main reader-facing table.

- Goal Loop: stock; whole-goal assessor-worker loop.
- Build Basic: stock; headless, otherwise default workflow settings.
- Build Basic: stock; serial implementation and PR delivery enabled.
- Build Basic: modified local pack copy; request retrieval, repository binding and task-ordering prompt overrides; serial implementation and PR delivery.
- Linear Build: maintained custom pack importing upstream Build Basic and supplying overrides; serial implementation and PR delivery.

The modified copy used the native pack mechanism but did not have a separately maintained custom-pack identity. Linear Build did. Never call the modified copy unchanged stock. Separate deployment isolation and provider trust from source edits, while disclosing that those setup measures overlap catalogued engine workarounds.

## Main comparison columns

Preserve all agreed metrics: workflow/pack, customization, execution settings, independent scenarios passed, PR delivered, elapsed, total tokens, estimated API cost, provider sessions, peak parallel implementation workers, review/work rounds, approval accuracy, reviewed versus delivered candidate, and failures/recovery/intervention. Split into readable tables rather than squeeze all columns onto one page.

Do not include time by phase; user explicitly removed it. Show elapsed time only for scorable candidates. Include recorded tokens and usage for unscorable runs too; unscorable is not unmeasured. Use a dash for unavailable/not-applicable values, not “pending” for completed runs. Different round types are not interchangeable.

## Golden Path foundation and verification

Explain that all contestants inherited the same Golden Path-derived Room Booking seed. It already contained substantial engineering verification: architecture boundaries, lint, typechecking, builds and 181 architecture tests. Those architecture tests are inherited foundation checks, not 181 newly authored Room Booking behavior tests.

Show three distinct evidence categories:

1. Foundation verification: inherited architecture tests, lint, typechecking and build. Establishes foundation conformance within exercised checks.
2. Application tests: Room Booking unit tests and browser/API end-to-end tests available to contestants, including their additions and modifications.
3. Independent acceptance: private 68-scenario suite derived from the shared brief and withheld from contestants.

Independent scoring logs show:

| Configuration | Application unit tests | Architecture tests | Browser/API end-to-end tests | Independent acceptance |
|---|---|---|---|---|
| Goal Loop | 9/9 | 181/181 | 18/18 | 67/68 |
| Modified Build Basic | 40/40 | 181/181 | 14/14 | 66/68 |
| Linear Build local candidate | 20/20 | 181/181 | 18/18 | 66/68 |

Both unmodified stock configurations lacked an integrated implementation candidate for independent full-suite scoring. Do not use 0/N to imply their partial work ran and failed all tests.

These are results on independently scored exact commits, not a claim that every in-run test command passed. Linear Build suffered unresolved verification during execution but its committed candidate passed fresh independent checks. Candidates passed their repository tests and still missed acceptance behavior. Test counts do not establish equivalent coverage; inherited architecture tests must not inflate the apparent amount of application-specific testing. A unit/browser test can assert multiple behaviors; do not equate its denominator with acceptance scenarios.

## Results and resource data

Read report/results.json, COMPARISON.md, scoring/RESULTS.md and evidence/INDEX.md. Modified Build Basic usage was collected later in evidence/stockc-repaired/raw/usage-collected-20261205.json:

- 30 sessions; 160,443,357 total tokens.
- 159,804,615 input, including 156,282,496 cached; 3,522,119 uncached.
- 638,742 output including 310,922 reasoning.

Other recorded totals: Goal Loop 62,743,911; Linear Build 146,918,960; stock headless 218,817,424; stock configured 17,535,801.

Use standard GPT-6 Luna API-equivalent token rates checked December 5: $0.10 per million uncached input, $0.01 cached input, $0.50 output. Source: https://developers.openai.com/api/docs/models/gpt-6-luna . Goal Loop approximately $0.93; modified Build Basic $2.23; Linear Build $2.25. Calculate other rows from structured input/cached/output counters, not rounded total tokens. Exclude separately priced cache writes and tool fees; call these estimates, not actual subscription charges. Reasoning is included in output; cached input is included in input. Do not double-count.

Accounting difference: Linear Build's original aggregate includes database-maintenance sessions; modified follow-up excludes shared City maintenance. Disclose or normalize through documented additional analysis, without silently changing historical totals.

## Findings worth explaining

- Newer Linear Build reached 66/68 locally versus the earlier delivered Linear Build's 43/68, but failed to deliver. Separate observed correctness improvement from delivery regression; prompt-change causality is not isolated.
- Modified Build Basic and Linear Build tied on scenario count but missed different behaviors and used different approval practices.
- Modified Build Basic recovered from dependency inconsistency and caught/fixed FIFO ordering, a defect Goal Loop missed.
- Modified Build Basic approved dirty implementation at seed HEAD, had repair declare done without another independent lane approval round, then committed during publication. Do not equate this with Linear Build's clean exact-approved-commit guarantee.
- Linear Build's successful check results reached acceptance; later check outcomes and installs became unobservable across turns. Final prompt-path misinterpretation aborted synthesis/repair. Avoid the inaccurate blanket explanation “evidence never transferred.”
- Some omitted engine safeguards were not exercised. No failing prerequisite/preflight in the successful modified path proves failed-prerequisite gating unnecessary. Root-claim/demand causes remain partly unresolved.
- Stock headless reached six simultaneous implementation workers and left unintegrated worktrees. Parallel activity is not delivered integrated progress.
- Broad alternatives remain hypotheses: workflow granularity, staged review, engine defects, host/tool ownership, accumulated pack complexity and model judgments. Do not turn these into a settled architectural verdict.

## Supporting investigation

Detailed investigation and architectural questions:
`<private-investigation>`.

Copy relevant evidence into the portable report pack before citing it; a reference to /tmp or a private local file alone is not portable preservation. Read source records in full for material judgments. The original comparison remains historical evidence; later corrections and additions must be reconciled visibly.

## Production

Use the executive-report skill: standalone PDF, dark teal cover, executive summary second, principal comparison third, readable light interiors and descriptive citations. Include a portable evidence companion, structured data, source provenance, build source and verified ZIP. The previous report is a visual/build reference, not an input for new scores. No new report workflow is launched by this brief.

## Required methods section: setting, controls, variations and measurement

The reader must understand the experimental setting before interpreting scores. Explain a “run” as one fresh implementation attempt, not an independent repetition of every other configuration. There were four initial configurations plus one separately authorized modified follow-up. Each configuration has one observed trial; this is not a statistical reliability study.

### Setting and task

Describe Room Booking as a software assignment built on an existing Golden Path-derived application foundation. Explain what the twelve cumulative levels require in ordinary language: rooms and bookings; conflicts/cancellation; booking policies; room features/search; editing/versioning; local time/opening hours; concurrency/idempotency; recurring series; series operations; closures; waitlists and promotion. This is a bundled assignment supplied at once, not twelve successive independently dispatched runs. All contestants used Luna High. Opus coordinated and scored, not as the application implementation model. They ran on a shared local Mac using isolated application repositories/databases and the selected workflow infrastructure; disclose host contention as a timing limitation.

### What remained the same

- Exact seed commit 7f3abcb5e7f8db48f35b0878cdbfca7b0364a4d3 and frozen written Levels 1–12 brief. Gas City received it as the target request bead; Goal Loop received the same brief nested in GOAL.md. Describe that delivery difference explicitly.
- Same inherited foundation and its verification, fresh private repository per contestant, same Luna model/effort and delivery request: one open, unmerged PR against main, not a push to main.
- Independent scorer and prior diagnoses withheld from contestant context. Frozen scenario definitions and exact-head scoring sequence held fixed. Fixed clock applied to scenarios; required repository checks ran with ROOM_BOOKING_NOW unset.
- All Gas City arms used engine 1.5.1 and upstream pack 5bf643c; City isolation and different ports prevented direct service collisions. Goal Loop ran on Temporal. Product-level comparison does not hold engine constant across Goal Loop and Gas City.
- Record common 24-hour campaign cutoff and the distinct logical workflow limits; do not pretend 40 Goal Loop work rounds equals ten Build Basic iterations or six starter-review attempts.

### What differed

Include a configuration matrix with source identity separate from operational settings:

| Dimension | Goal Loop | Stock Build Basic, headless | Stock Build Basic, configured | Modified Build Basic | Linear Build |
|---|---|---|---|---|---|
| Execution arrangement | Whole-goal assessor–worker on Temporal | Gas City Build Basic | Same stock pack | Local copy of stock pack | Custom pack extending Build Basic |
| Source customization | None to selected version | None | None | Three prompt files changed | Maintained formulas, prompts, checks and remedies |
| Implementation arrangement | Whole-goal work turns | Separate per-item worktrees | Shared-session path | Prepared shared worktree and ordered tasks | Prepared shared worktree and ordered tasks |
| Implementation session cap | Sequential loop | No configured cap | One | One | One |
| Interaction | Unattended | Headless | Headless | Headless | Headless |
| Publication | Required by Goal | Switches false | Switches true | Switches true | Switches true |
| Review/repair | Assessor with independent verifier | Stock parallel lanes | Stock parallel lanes | Stock parallel lanes; repair/final review as observed | Modified lane ownership, evidence handoff and candidate checks |
| Claim remedies | Not applicable | No Linear Build filter/watcher | No Linear Build filter/watcher | No Linear Build filter/watcher | Claim filter, watcher and shared fragment |

Explain the three modified-pack edits by purpose, not only file count. State that native configuration changes preserve “stock” source identity, whereas prompt/formula edits do not. Explain that different packet/host settings can matter despite selecting the same model. Gas City used Codex CLI 0.158.0; Goal Loop used Codex 0.160.1 through ACP. Trust interventions were not equal across arms; do not describe all operator conditions as controlled.

### What was measured and how

- Independent correctness: 68 frozen acceptance scenarios on the exact delivered PR head, or explicitly identified committed local candidate when undelivered. Report unscorable when no integrated candidate exists; no coordinator assembly or silent repair. Positive control 68/68 and seed negative control 0/68. Explain shared-prerequisite failures and scorer-audit exceptions.
- Repository verification: fresh scoring checkout executes installation, verify, build and browser/API e2e; retain command exits. Separately report actual application unit, inherited architecture and browser/API test counts from logs. Passing these does not imply 68/68 acceptance or native workflow approval.
- Delivery: read back PR existence, open/unmerged state, base and head, and compare remote branch/commit. Distinguish delivered code from local and dirty candidate state.
- Native outcome/approval accuracy: inspect engine-owned execution records and compare completion claims with private scoring. An approved outcome and correct implementation are separate observations.
- Elapsed: dispatch acknowledgment to native terminal timestamp, not CPU/model time or pure implementation time. Stock-headless includes an observed startup block. Display elapsed only for scorable rows per user instruction; retain all timing provenance in evidence. Omit phase-time charts and columns.
- Usage: sum the final cumulative input, cached input and output counters once per selected Codex session within recorded directory/time boundaries. Cached input is a subset, reasoning is included in output. Include usage even when no candidate was scorable. Explain shared maintenance allocation differences.
- API-equivalent cost: apply dated standard Luna input/cache/output rates to observed token categories, disclose exclusions and distinguish from actual subscription charges.
- Sessions, rounds, concurrency: count provider sessions and native work/review attempts from their respective records; measure peak implementation overlap separately from reviewer parallelism. Do not equate session count with worker-task count or review rounds with Goal Loop work rounds.
- Recovery/intervention: trace failures and subsequent actions, identify the actor, and distinguish autonomous agent/native recovery, planned pack remedies, operator setup correction and later modified attempts. Missing attribution stays unknown.

### Interpretation boundaries

Explain what each contrast can address: stock headless versus stock configured changes several settings together; configured stock versus modified Build Basic adds three prompt overrides and recorded startup corrections; configured stock versus Linear Build adds the maintained pack/remedies; Goal Loop versus each Gas City arm compares complete workflow products and hosts. The modified follow-up is not a replacement outcome for failed stock. These contrasts do not identify an isolated causal effect of every override, decomposition itself, or the engine. Keep hypotheses and opinions labelled separately from measured results.
