"""Deterministic measurements over an evidence directory.

Reads experiment.json, candidates/, attempts/ and rates/ as defined in docs/evidence.md
and writes data/metrics.json and data/metrics.csv. Missing inputs stay missing values
with their reasons; tables render them as a dash.

usage: calculate.py EVIDENCE_DIR [--out DIR]
"""
import argparse
import csv
import json
import sys
from datetime import datetime
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

DASH = "—"


def is_missing(value):
    return isinstance(value, dict) and "missing" in value


def missing(kind, reason):
    return {"missing": kind, "reason": reason}


def _load_dir(path):
    return {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(path.glob("*.json"))}


def load_experiment(root):
    """Load every record kind from an evidence directory."""
    root = Path(root)
    rates = {}
    for record in _load_dir(root / "rates").values():
        current = rates.get(record["model"])
        if current is None or record["checked"] > current["checked"]:
            rates[record["model"]] = record
    return {
        "experiment": json.loads((root / "experiment.json").read_text(encoding="utf-8")),
        "candidates": _load_dir(root / "candidates"),
        "attempts": _load_dir(root / "attempts"),
        "rates": rates,
    }


def _seconds(start, end):
    parse = lambda s: datetime.fromisoformat(s.replace("Z", "+00:00"))
    return int((parse(end) - parse(start)).total_seconds())


def format_duration(seconds):
    hours, rest = divmod(seconds, 3600)
    minutes, secs = divmod(rest, 60)
    return f"{hours}h{minutes:02d}m{secs:02d}s"


def _cents(value):
    return Decimal(value).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def cost(usage, rate):
    """API-equivalent cost in the rate's currency, or a missing value."""
    if is_missing(usage):
        return usage
    if rate is None:
        return missing("unavailable", "No dated rate record for this model.")
    per = rate["perMillion"]
    million = Decimal(1_000_000)
    uncached = Decimal(usage["input"] - usage["cachedInput"])
    total = (uncached * Decimal(str(per["uncachedInput"]))
             + Decimal(usage["cachedInput"]) * Decimal(str(per["cachedInput"]))
             + Decimal(usage["output"]) * Decimal(str(per["output"]))) / million
    return {"amount": float(_cents(total)), "currency": rate["currency"], "rate": rate["checked"]}


def approval_accuracy(native, acceptance):
    """Compare the native completion claim with independent acceptance."""
    claimed = native.get("claimsComplete")
    if claimed is None:
        return missing("unavailable", "No native completion claim recorded.")
    if is_missing(acceptance) and acceptance["missing"] != "no-candidate":
        return acceptance
    complete = not is_missing(acceptance) and acceptance["passed"] == acceptance["total"]
    if claimed == complete:
        return "accurate"
    return "over-claimed" if claimed else "under-claimed"


def _fraction(value):
    return DASH if is_missing(value) or value is None else f"{value['passed']}/{value['total']}"


def _number(value):
    return DASH if is_missing(value) or value is None else f"{value:,}"


def _delivered(delivery):
    return not is_missing(delivery) and delivery.get("pr") is not None


def _delivery_text(delivery):
    if is_missing(delivery):
        return DASH
    if not _delivered(delivery):
        return "None"
    state = "open, unmerged" if delivery.get("state") == "OPEN" and not delivery.get("merged") else delivery.get("state", "").lower()
    return f"PR {state}"


def _rounds_text(rounds):
    if is_missing(rounds) or not rounds:
        return DASH
    return "; ".join(
        f"{r['count']} {r['kind']}" + (f" of {r['limit']}" if r.get("limit") else "") for r in rounds
    )


def metrics(attempt, candidate, rates):
    """One measurement row for an attempt."""
    acceptance = attempt["acceptance"]
    usage = attempt["usage"]
    scorable = not is_missing(acceptance)
    recorded = _seconds(attempt["dispatch"], attempt["terminal"])
    tokens = usage if is_missing(usage) else {
        "input": usage["input"],
        "cachedInput": usage["cachedInput"],
        "uncachedInput": usage["input"] - usage["cachedInput"],
        "output": usage["output"],
        "reasoning": usage["reasoning"],
        "total": usage["input"] + usage["output"],
    }
    row = {
        "attempt": attempt["id"],
        "candidate": candidate["id"],
        "label": candidate["label"],
        "kind": attempt["kind"],
        "parent": attempt.get("parent"),
        "acceptance": acceptance,
        "scorable": scorable,
        "checks": attempt["scored"]["checks"] if not is_missing(attempt["scored"]) else attempt["scored"],
        "tests": attempt["tests"],
        "delivery": attempt["delivery"],
        "delivered": _delivered(attempt["delivery"]),
        "elapsedRecordedSeconds": recorded,
        "elapsedSeconds": recorded if scorable else missing(
            "not-applicable", "Elapsed is shown only for scorable attempts; the recorded value is kept in elapsedRecordedSeconds."),
        "timingNotes": attempt.get("timingNotes", []),
        "tokens": tokens,
        "cost": cost(usage, rates.get(candidate["model"])),
        "sessions": usage if is_missing(usage) else usage["sessions"],
        "usageBoundary": None if is_missing(usage) else usage.get("boundary"),
        "peakImplementationWorkers": attempt["peakImplementationWorkers"],
        "peakAllRoles": attempt["peakAllRoles"],
        "nativeRounds": attempt["nativeRounds"],
        "native": attempt["native"],
        "approvalAccuracy": approval_accuracy(attempt["native"], acceptance),
        "reviewedCandidate": attempt["reviewedCandidate"],
        "recovery": attempt.get("recovery", []),
        "interventions": attempt.get("interventions", []),
        "corrections": attempt.get("corrections", []),
    }
    row["display"] = display(row)
    return row


def display(row):
    """Reader-facing strings for every tabulated measurement; dashes for missing values."""
    tokens = row["tokens"]
    get = lambda key: DASH if is_missing(tokens) else _number(tokens[key])
    tests = row["tests"]
    checks = row["checks"]
    return {
        "acceptance": "Not scorable" if not row["scorable"] else _fraction(row["acceptance"]),
        "delivery": _delivery_text(row["delivery"]),
        "elapsed": DASH if is_missing(row["elapsedSeconds"]) else format_duration(row["elapsedSeconds"]),
        "input": get("input"),
        "cachedInput": get("cachedInput"),
        "output": get("output"),
        "reasoning": get("reasoning"),
        "totalTokens": get("total"),
        "cost": DASH if is_missing(row["cost"]) else f"${row['cost']['amount']:.2f}",
        "sessions": _number(row["sessions"]),
        "peakImplementationWorkers": _number(row["peakImplementationWorkers"]),
        "peakAllRoles": _number(row["peakAllRoles"]),
        "nativeRounds": _rounds_text(row["nativeRounds"]),
        "approvalAccuracy": DASH if is_missing(row["approvalAccuracy"]) else row["approvalAccuracy"].capitalize(),
        "reviewedCandidate": row["reviewedCandidate"] or DASH,
        "unitTests": DASH if is_missing(tests) else _fraction(tests["unit"]),
        "architectureTests": DASH if is_missing(tests) else _fraction(tests["architecture"]),
        "e2eTests": DASH if is_missing(tests) else _fraction(tests["e2e"]),
        "checks": DASH if is_missing(checks) else " / ".join(str(checks[k]) for k in ("install", "verify", "build", "e2e")),
        "recovery": "; ".join(f"{r['failure']} → {r['action']} ({r['actor']})" for r in row["recovery"]) or DASH,
        "interventions": "; ".join(f"{i['description']} ({i['actor']})" for i in row["interventions"]) or "None",
    }


def calculate(root):
    records = load_experiment(root)
    rows = [
        metrics(attempt, records["candidates"][attempt["candidate"]], records["rates"])
        for attempt in sorted(records["attempts"].values(), key=lambda a: a.get("order", 0))
    ]
    return {
        "experiment": records["experiment"]["id"],
        "scenarioTotal": records["experiment"]["scenarioTotal"],
        "rates": records["rates"],
        "attempts": rows,
    }


def write(result, out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "metrics.json").write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    keys = list(result["attempts"][0]["display"]) if result["attempts"] else []
    with (out / "metrics.csv").open("w", newline="", encoding="utf-8") as fh:
        writer = csv.writer(fh)
        writer.writerow(["attempt", "label", "kind", *keys])
        for row in result["attempts"]:
            writer.writerow([row["attempt"], row["label"], row["kind"], *(row["display"][k] for k in keys)])


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("evidence_dir")
    parser.add_argument("--out", help="output directory (default EVIDENCE_DIR/report/dist/data)")
    args = parser.parse_args(argv)
    result = calculate(args.evidence_dir)
    write(result, args.out or Path(args.evidence_dir) / "report" / "dist" / "data")
    for row in result["attempts"]:
        print(f"{row['attempt']}: {row['display']['acceptance']}, {row['display']['totalTokens']} tokens, {row['display']['cost']}", file=sys.stderr)


if __name__ == "__main__":
    main()
