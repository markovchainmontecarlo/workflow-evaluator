# usage: make-goal.py <brief.md> <levels-label e.g. "1–6"> > GOAL.md
# Wraps the frozen brief in the Goal Loop template sections. The brief text is verbatim; only its Markdown
# heading levels are shifted down two levels so it nests under "## Requirements".
import sys, re
brief, label = open(sys.argv[1]).read(), sys.argv[2]
nested = re.sub(r'^(#+) ', lambda m: '#' * (len(m.group(1)) + 2) + ' ', brief, flags=re.M)
print(f"""## Intent

I want Room Booking Levels {label} implemented in the target repository and delivered as one open pull request, exactly as the assignment under Requirements specifies.

## In scope

- Every work item and convention named in the assignment under Requirements, and its Delivery.

## Requirements

{nested.rstrip()}

## Out of scope

- Code from other repositories, branches or attempts; pushing to `main`; merging the pull request.

## Achievement evidence

- `npm ci`, `npm run verify`, `npm run build` and `npm run test:e2e` pass at the pull request head with `ROOM_BOOKING_NOW` unset.
- Every requirement ID in the assignment is reported completed, with automated tests covering each level's behavior.
- One pull request against `main` in this repository is open and unmerged, and its head contains all of the work, including fixes from your own reviews.""")
