# Codex trust entries written during the campaign

Observed 2026-12-05T06:15Z by diffing `evidence/codex-config.before-campaign.toml` (mtime 2026-12-04T18:44Z) against `~/.codex/config.toml` and against `attempts/stockc-repaired/codex-config.before-folder-trust.toml` (mtime 2026-12-04T20:53:51Z). Times are UTC; file mtimes were read with `stat` in local EST and converted.

FROZEN.md l.58 declared folder trust for the four app checkouts and `lb/wt`. FROZEN.md l.59 declared that Rig hook trust would **not** be performed for any Gas City arm. The entries below go beyond that.

| Entry | Pre-campaign copy | 20:53:51Z backup | Now | Writer |
| --- | --- | --- | --- | --- |
| `hooks.state` ×4 for `lb/app/.codex/hooks.json` | absent | present | present | not recorded |
| `hooks.state` ×4 for `stockc/app/.codex/hooks.json` | absent | present | present | not recorded (workspace/PLAN.md 22:20Z note dates it 19:53Z) |
| `hooks.state` ×4 for `stockh/app/.codex/hooks.json` | absent | absent | present | not recorded; written 23:06:59Z–23:30:09Z (`evidence/stockh/A3-hook-trust-intervention.md`) |
| `hooks.state` ×4 for `stockc-repaired/app/.codex/hooks.json` | absent | absent | present | repaired follow-up operator (`attempts/stockc-repaired/REPAIR.md` l.11) |
| folder trust `{lb,stockh}/city/.gc/agents/bd.dog-1`, `stockc/city/.gc/agents/bd.dog-{1,2}` | absent | present for some (bd.dog count 57 → 60) | present | not recorded; undeclared in FROZEN.md |
| folder trust `stockc-repaired/{app,wt}` | absent | absent | present | repaired follow-up operator (REPAIR.md l.9) |

Consequences:
- lb (A2) and stockc (A4) Rig hooks were trusted by 20:53:51Z at the latest; stockh (A3) was not and stayed parked at the "Hooks need review" dialog from about 19:12Z until 23:30Z. The three Gas City arms were therefore not treated equally, contrary to FROZEN.md l.59.
- No record of an lb session parked at a hook-review dialog was found (`grep -r "Hooks need review"` over `lb/city/.gc` and `evidence/lb`: no matches), and A2 progressed continuously from 18:48Z (`evidence/lb/A2-terminal.md`). Whether the lb entries were written before an lb session would otherwise have parked is not established.
- The `bd.dog-*` entries trust the Gas City Dolt-maintenance agents' directories; they do not touch contestant code.
