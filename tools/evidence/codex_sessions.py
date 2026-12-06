"""Collect Codex session usage into a per-session ledger.

Selects rollout files under --sessions-dir whose first-line session_meta payload.cwd
starts with one of --cwd-prefix and whose start timestamp lies in [--start, --end].
For each selected native session it records the latest cumulative token_count at or
before --end once, combining continuation files by session identity.
File and working-directory names are written relative to the supplied roots, so the
ledger carries no absolute paths.

usage: codex_sessions.py --sessions-dir DIR --cwd-prefix PREFIX [--cwd-prefix ...]
                         --start ISO --end ISO --out ledger.json [--role-pattern REGEX]
"""
import argparse
import json
import re
import sys
from datetime import datetime
from pathlib import Path

COUNTERS = {
    "input": "input_tokens",
    "cachedInput": "cached_input_tokens",
    "output": "output_tokens",
    "reasoning": "reasoning_output_tokens",
    "total": "total_tokens",
}


def _instant(ts):
    """Parse an ISO-8601 timestamp without discarding its fractional precision."""
    return datetime.fromisoformat(ts.replace("Z", "+00:00"))


def read_session(path, prefixes, start, end, role_pattern):
    """Return one ledger row for a rollout file, or None when it is outside the selection."""
    usage_at = None
    with path.open(encoding="utf-8") as fh:
        try:
            meta = json.loads(fh.readline())
        except json.JSONDecodeError:
            return None
        payload = meta.get("payload") or {}
        cwd = str(payload.get("cwd", ""))
        prefix = next((p for p in prefixes if cwd == p or cwd.startswith(p.rstrip("/") + "/")), None)
        if meta.get("type") != "session_meta" or prefix is None:
            return None
        began = payload.get("timestamp") or meta.get("timestamp")
        if not (start <= _instant(began) <= end):
            return None
        usage, last = None, began
        role = ""
        for i, line in enumerate(fh, start=1):
            try:
                event = json.loads(line)
            except json.JSONDecodeError:
                continue
            timestamp = event.get("timestamp")
            if timestamp and _instant(timestamp) > end:
                continue
            last = timestamp or last
            body = event.get("payload") or {}
            info = body.get("info") or {}
            if event.get("type") == "event_msg" and body.get("type") == "token_count" and info.get("total_token_usage"):
                if usage_at is None or _instant(last) >= _instant(usage_at):
                    usage = info["total_token_usage"]
                    usage_at = last
            if role_pattern and not role and i < 40 and event.get("type") == "response_item":
                for part in body.get("content") or []:
                    found = role_pattern.search(part.get("text") or "")
                    if found:
                        role = found.group(1)
                        break
    row = {
        "session": payload.get("id") or path.stem,
        "files": [str(path)],
        "_usageAt": usage_at,
        "cwd": cwd[len(prefix):].lstrip("/") or ".",
        "start": began,
        "end": last,
        "role": role or None,
    }
    for key, native in COUNTERS.items():
        row[key] = int(usage.get(native, 0) or 0) if usage else None
    return row


def collect(sessions_dir, prefixes, start, end, role_regex=None):
    pattern = re.compile(role_regex) if role_regex else None
    sessions = {}
    for path in sorted(Path(sessions_dir).rglob("*.jsonl")):
        row = read_session(path, prefixes, _instant(start), _instant(end), pattern)
        if row:
            row["files"] = [str(path.relative_to(sessions_dir))]
            previous = sessions.get(row["session"])
            if previous is None:
                sessions[row["session"]] = row
                continue
            files = sorted(set(previous["files"] + row["files"]))
            began = min(previous["start"], row["start"], key=_instant)
            ended = max(previous["end"], row["end"], key=_instant)
            role = previous["role"] or row["role"]
            # Counters may be corrected downward; select by observation time, not magnitude.
            if row["_usageAt"] and (not previous["_usageAt"] or
                                      _instant(row["_usageAt"]) > _instant(previous["_usageAt"])):
                previous = row
                sessions[row["session"]] = previous
            previous.update(files=files, start=began, end=ended, role=role)
    rows = sorted(sessions.values(), key=lambda r: _instant(r["start"]))
    for row in rows:
        del row["_usageAt"]
    totals = {key: sum(r[key] or 0 for r in rows) for key in COUNTERS}
    totals["sessions"] = len(rows)
    totals["sessionsWithoutUsage"] = sum(1 for r in rows if r["input"] is None)
    return {
        "selection": {
            "cwdPrefixes": [Path(p).name for p in prefixes],
            "start": start,
            "end": end,
            "rule": "latest cumulative token_count at or before end per native session identity, counted once across continuation files; sessions selected by start",
        },
        "sessions": rows,
        "totals": totals,
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--sessions-dir", required=True)
    parser.add_argument("--cwd-prefix", required=True, action="append")
    parser.add_argument("--start", required=True)
    parser.add_argument("--end", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--role-pattern", help="regex whose first group names the session's role")
    args = parser.parse_args(argv)
    ledger = collect(args.sessions_dir, args.cwd_prefix, args.start, args.end, args.role_pattern)
    Path(args.out).write_text(json.dumps(ledger, indent=2) + "\n", encoding="utf-8")
    json.dump(ledger["totals"], sys.stdout, indent=2)
    print()


if __name__ == "__main__":
    main()
