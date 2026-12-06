# Frozen progression (Room Booking)

- `source/CONVENTIONS.md`, `source/LEVELS.md`: the 25 levels (5 work items each) and contract conventions.
- `levels/LNN.md`: the exact contestant brief for level NN (level text, conventions, delivery, earlier levels as context). Both contestants receive the same brief verbatim.
- `scoring/`: independent scorer. `run.mjs --checkout <built checkout> --levels <list> --out <dir>` runs each level's scenarios against a fresh database in a disposable native PostgreSQL cluster with `ROOM_BOOKING_NOW=2027-03-01T08:00:00Z`, the built API and the Vite web app (Playwright from the checkout). 139 scenarios, 23 of them browser scenarios.
- Scoring of an attempt at level N: exact PR head in a fresh clone; `npm ci`, `npm run verify`, `npm run build`, `npm run test:e2e`; then scenarios for levels 1..N. Initial pass = verify 0, e2e 0, every level-N scenario passes, and every earlier-level scenario that passed at the attempt's starting revision still passes.
- Not shown to contestants: `scoring/`, `source/`, this README. Frozen at the time in `frozen-at.txt`; integrity in `SHA256SUMS`.
