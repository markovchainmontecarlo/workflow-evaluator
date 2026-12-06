# Room Booking, December 4, 2026: four configurations and a modified follow-up

A dated historical example imported from the retained campaign records. Outcomes, seed, brief and scorer identities are unchanged. Later additions, such as the follow-up's usage, are recorded as dated `corrections` in the attempt records, never as silent edits.

This campaign ran on a private, Golden Path-derived seed (`7f3abcb5`) with the original brief and frozen scorer. The [current Room Booking experiment](../../README.md) uses the public Application Foundation, an adapted brief and an adapted scoring harness with different identities. These results do not describe that experiment, and no result exists for it.

## Contents

| Path | Content |
| --- | --- |
| `experiment.json` | Seed, brief, scorer and control identities; common conditions |
| `candidates/` | Five configurations; source identity separate from execution settings. `patches/modified-build-basic.patch` publishes the campaign-authored additions only |
| `attempts/` | Four initial attempts and one separately authorized follow-up (`kind: follow-up`, `parent: a4-stock-configured`) |
| `rates/` | GPT-6 Luna API-equivalent rates checked December 5, 2026 |
| `original/brief/` | Byte-identical brief (`sha256 dd95ad7d…`), its Goal Loop wrapping and the scorer audit |
| `original/scorer/` | Byte-identical frozen scorer bundle; `SHA256SUMS` hashes to `d5c2f58e…` and lists 54 files. The campaign used levels L01–L12 (68 scenarios) |
| `original/score-head.sh` | Historical exact-head scoring sequence; private locations replaced by documented variables |
| `evidence/` | Sanitized coordinator records, scoring exits, scenario logs, test-count extracts and per-session usage ledgers |
| `OMISSIONS.md` | Material retained privately and not published |
| `report/` | Narrative content, citation sources and the generated report |

## How measurements were obtained

Every number comes from records written during or after the campaign: native terminal records read with read-only commands, PR readback, exact-head scoring logs, and Codex session files summed once per session. See [docs/measurements.md](../../../../docs/measurements.md) for definitions and `evidence/INDEX.md` for the original index (paths are relative to the private campaign directory).

Recalculate and render:

```sh
.venv/bin/python tools/metrics/calculate.py experiments/room-booking/history/2026-12-04-four-arm
.venv/bin/python tools/report/build.py experiments/room-booking/history/2026-12-04-four-arm
```
