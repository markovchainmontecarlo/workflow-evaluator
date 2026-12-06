"""Peak interval overlap, separately for implementation roles and for all roles.

Input: a JSON list of {"role", "start", "end"} intervals (ISO-8601 UTC). Roles named by
--implementation-role count toward the implementation peak; every interval counts
toward the all-role peak. An interval ending at the same instant another starts closes
first.

usage: overlap.py intervals.json --implementation-role ROLE [--implementation-role ...]
"""
import argparse
import json
import sys


def peak_overlap(intervals):
    """Return (peak, first instant the peak was reached) for (start, end) pairs."""
    events = []
    for start, end in intervals:
        events.append((start, 1))
        events.append((end, -1))
    events.sort(key=lambda e: (e[0], e[1]))
    level = peak = 0
    at = None
    for instant, delta in events:
        level += delta
        if level > peak:
            peak, at = level, instant
    return peak, at


def summarize(intervals, implementation_roles):
    impl = [(i["start"], i["end"]) for i in intervals if i.get("role") in implementation_roles]
    every = [(i["start"], i["end"]) for i in intervals]
    impl_peak, impl_at = peak_overlap(impl)
    all_peak, all_at = peak_overlap(every)
    return {
        "implementationRoles": sorted(implementation_roles),
        "peakImplementationWorkers": impl_peak,
        "peakImplementationAt": impl_at,
        "peakAllRoles": all_peak,
        "peakAllRolesAt": all_at,
        "intervals": len(every),
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("intervals")
    parser.add_argument("--implementation-role", action="append", default=[])
    args = parser.parse_args(argv)
    with open(args.intervals, encoding="utf-8") as fh:
        intervals = json.load(fh)
    json.dump(summarize(intervals, set(args.implementation_role)), sys.stdout, indent=2)
    print()


if __name__ == "__main__":
    main()
