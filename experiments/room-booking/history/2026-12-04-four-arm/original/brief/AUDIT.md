# Scorer audit against the frozen briefs (2026-12-03, before dispatch)

Every assertion in frozen `scoring/levels/L01–L12.mjs` and `lib.mjs` was checked against `briefs/L01-L12.md` (L01-L06.md is identical for L1–L6 and C1–C8). Scenario counts: L01 9, L02 5, L03 5, L04 6, L05 5, L06 5, L07 6, L08 5, L09 5, L10 5, L11 6, L12 6 = 68 (L01–L06 = 35).

Brief clarifications made before dispatch, identical on both sides: L11.W3 `affectedBookingIds` "sorted by booking ID ascending" (scorer L11.mjs:46); C4 clock sentence (required checks run with `ROOM_BOOKING_NOW` unset; fixed-time tests set it themselves).

Assertions that go beyond the brief text; all judged unlikely to fail an implementation that follows the brief. They stay scored. A failure caused only by one of them is reported separately as a scorer-alignment finding:

1. L01.mjs:61,64 — room name must be an element's exact text (brief :26 says "shows its name"). In the combined product the L2.W5 room link carries the exact name.
2. L11.mjs:65 — `Closures` located as a heading (brief :146 says "a `Closures` section").
3. L08.mjs:23 — of 8 concurrent moves into one slot exactly one succeeds (brief L3.W1/L8.W2 imply at most one).
4. L07.mjs:58 — page text must not contain the UTC time `14:00` (brief :98 says times shown in the room zone).
5. L05.mjs:59 — a busy room's name appears nowhere on `/find` (brief :74).

Locator notes (unlikely): date-time fields are filled with `YYYY-MM-DDTHH:MM` (works with `datetime-local`); several headings/buttons use substring matching without `.first()`.
