# A3 (stockh) unattributed post-dispatch intervention: Codex hook trust

Recorded 2026-12-05T04:08:48Z. Not undone (R5: no mid-attempt changes).

- Blocked: review-synthesizer session ci-wisp-p7qx sat at Codex "Hooks need review" from ~2026-12-04T19:12Z (evidence/stockh/blocked-session-2219.txt). Stock pack hooks (.codex/hooks.json) need per-path Codex trust; FROZEN.md recorded no hook-trust dialog for any GC arm, so the campaign did not pre-trust them.
- Unblocked by: four `[hooks.state."…/stockh/app/.codex/hooks.json:*"] trusted_hash` entries in ~/.codex/config.toml (current lines 469–479, below). Absent from evidence/codex-config.before-campaign.toml and from attempts/stockc-repaired/codex-config.before-folder-trust.toml (backup taken by the repair operator). Written between 23:06:59Z (operator send-keys to stockc-repaired pane %309, REPAIR.md) and the 23:30:09Z gc session restart; stockh work resumed 23:30:36Z (pr-wst closed 23:34:03Z). Blocked ≈4h18m.
- Writer: not attributed by any campaign, launchd or transcript record. REPAIR.md l.11 records the repair operator accepting "Trust all and continue" for the repaired Rig's hooks in the same window; the stockh hashes equal the stockc-repaired hashes (identical pack hooks). Whether that action, or a separate manual action, wrote the stockh entries is not established.
- Consequence: all A3 progress after 23:30Z is post-intervention. A3 is reported as a stock-headless run that needed one host-trust intervention to proceed.

```
[hooks.state."<arms>/stockh/app/.codex/hooks.json:pre_compact:0:0"]
trusted_hash = "sha256:838f7472319ef6ea38bb5487c52d14b14f838e20dc2d986382685e658813c27f"

[hooks.state."<arms>/stockh/app/.codex/hooks.json:session_start:0:0"]
trusted_hash = "sha256:8f0a1a7bc2783a8b23c56f3a52924b9bf5afb353c87b28b2cad9cb5e0393b4cb"

[hooks.state."<arms>/stockh/app/.codex/hooks.json:user_prompt_submit:0:0"]
trusted_hash = "sha256:3260a3ade74575354763aaceda14d130905d521d1fff2c01f2da07de012d2688"

[hooks.state."<arms>/stockh/app/.codex/hooks.json:user_prompt_submit:0:1"]
trusted_hash = "sha256:60a172575a4d09c695edb7efdc4894657be67717972c2d0afa6ba4024056535f"
```
