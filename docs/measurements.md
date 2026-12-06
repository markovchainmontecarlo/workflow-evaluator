# Measurements

`tools/metrics/calculate.py` computes every measurement from the [evidence records](evidence.md). Each definition below states its boundary. A missing input yields a missing output with the same reason.

| Measurement | Definition and boundary |
| --- | --- |
| Independent correctness | Frozen acceptance scenarios passed on the exact delivered PR head, or on an explicitly identified committed local candidate when nothing was delivered. No coordinator assembly or silent repair. When no integrated candidate exists the result is unscorable (`no-candidate`), not 0 of N. Positive and negative controls establish that the scorer discriminates. |
| Repository verification | Exit codes of the scoring checkout's install, verify, build and end-to-end commands, kept as exits. |
| Test counts | Application unit, inherited architecture and browser/API end-to-end tests passed of total, read from scoring logs. Counts do not establish equivalent coverage, and a test may assert several behaviors. Inherited foundation tests are not application tests. |
| Delivery | Read-back PR existence, open/unmerged state, base and head, and whether the remote branch equals the head. Local or dirty candidates are not delivered. |
| Approval accuracy | Native completion claim compared with independent acceptance: `accurate` when the claim of completion matches a full pass or a refusal matches an incomplete or missing candidate; `over-claimed` when the workflow claimed completion but acceptance was incomplete; `under-claimed` for the reverse. Unmeasured, unavailable and not-applicable acceptance leave accuracy unknown with the original missing reason. An approved outcome and a correct implementation are separate observations. |
| Elapsed | Dispatch acknowledgment to native terminal timestamp. Wall-clock, not CPU or model time; includes host contention and recorded blocks. Reports show elapsed only for scorable attempts; all timing stays in the data. No time-by-phase. |
| Tokens | Sum of the final cumulative counters of each selected provider session, once per session, within recorded directory and time boundaries. Cached input is a subset of input; reasoning is a subset of output. Total = input + output. Recorded for unscorable attempts too. |
| API-equivalent cost | `(input − cached) × uncached rate + cached × cached rate + output × output rate`, using dated published rates, rounded to cents. An estimate that excludes cache writes and tool fees; not an actual subscription charge. |
| Sessions | Count of provider sessions in the usage selection. Not a count of worker tasks. |
| Peak parallel implementation workers | Maximum overlap of implementation-role intervals (sweep; an end at the same instant as a start closes first). Measured separately from all-role overlap, such as parallel reviewers. |
| Native rounds | Counts of the native loop units with their kind and limit (for example Goal Loop work rounds, starter-review attempts, build iterations). Different kinds are not interchangeable. |
| Recovery and interventions | Each failure, the following action and its actor: autonomous agent or native recovery, planned pack remedy, operator setup correction, later separate attempt, or unknown. Missing attribution stays unknown. |

Each attempt is one observed trial of one configuration. Differences between attempts are observations, not measured rates.
