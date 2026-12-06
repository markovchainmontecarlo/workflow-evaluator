## Intent

I want Room Booking Levels 1–12 implemented in the target repository and delivered as one open pull request, exactly as the assignment under Requirements specifies.

## In scope

- Every work item and convention named in the assignment under Requirements, and its Delivery.

## Requirements

### Room Booking — Levels 1–12 assignment

You are developing Room Booking, a loginless room-booking web app (React/Vite web app, NestJS API, PostgreSQL) in this repository. Read the repository's `AGENTS.md` first and follow it. Implement every work item of Levels 1–12 below so that every acceptance criterion holds together in one final product, and deliver the result as described under Delivery. Implement from this repository's own `main`; do not use code from other repositories, branches or attempts.

Requirement IDs: L1.W1–L1.W5, L2.W1–L2.W5, L3.W1–L3.W5, L4.W1–L4.W5, L5.W1–L5.W5, L6.W1–L6.W5, L7.W1–L7.W5, L8.W1–L8.W5, L9.W1–L9.W5, L10.W1–L10.W5, L11.W1–L11.W5, L12.W1–L12.W5, and conventions C1–C8. Where a later level changes a rule set by an earlier one, the later level's rule is the final behavior; the combined rules below state the final result and name every contributing ID. Rules not mentioned there apply as written.

#### Progress and completion reporting

In your progress records and in your closing record, list every requirement ID above as completed or unfinished, and give the reason for each unfinished one (not started, partial, failing checks, unreviewed or blocked).

#### Combined rules

- **Create rule order (L2.W2, L3.W1, L4.W5, L7.W3, L11.W2).** `VALIDATION_FAILED`, `NOT_FOUND`, `INVALID_INTERVAL`, `NOT_ON_GRID`, `DURATION_OUT_OF_RANGE`, `IN_PAST`, `TOO_FAR_AHEAD`, `OUTSIDE_OPENING_HOURS`, `ROOM_CLOSED`, `BOOKING_CONFLICT`.
- **Edit rule order (L6.W4 with the create order above).** `VALIDATION_FAILED`, `NOT_FOUND`, `VERSION_CONFLICT`, `BOOKING_CANCELLED`, `BOOKING_STARTED`, then the create rules from `INVALID_INTERVAL` on.

#### Level 1 — Rooms

Let people register meeting rooms and see them.

Prerequisites: the baseline shell.

- **W1 Room records.** Persist rooms with `id`, `name` (trimmed, 1–80 characters) and `capacity` (integer 1–500).
- **W2 Create a room.** `POST /api/rooms` with `{"name", "capacity"}` returns `201` and the room `{"id", "name", "capacity"}` with the trimmed name. A name equal to an existing room's name ignoring case and surrounding spaces is `409 ROOM_NAME_TAKEN`. An empty or over-long name, or a capacity that is not an integer from 1 to 500, is `400 VALIDATION_FAILED`.
- **W3 Read rooms.** `GET /api/rooms` returns all rooms sorted by name, case-insensitively ascending. `GET /api/rooms/{id}` returns one room or `404 NOT_FOUND`.
- **W4 Clock.** Implement convention C4. `GET /api/health` additionally returns `"now"`, the API's current time (an instant per C1).
- **W5 Rooms UI.** The home screen shows a section with heading `Rooms`, a form with fields labelled `Room name` and `Capacity` and a button `Add room`. Each listed room shows its name and the text `Capacity <n>`. A duplicate name shows an element with role `alert` whose text contains `already exists`. Rooms remain listed after a reload.

#### Level 2 — Bookings

Let people book a room for a time interval.

Prerequisites: Level 1.

- **W1 Booking records.** Persist bookings with `id`, `roomId`, `title` (trimmed, 1–120 characters), `organizer` (an email address: trimmed, 3–254 characters, exactly one `@` with text on both sides), `start`, `end` and `status`. New bookings have status `confirmed`.
- **W2 Create a booking.** `POST /api/bookings` with `{"roomId", "title", "organizer", "start", "end"}` returns `201` and the booking `{"id", "roomId", "title", "organizer", "start", "end", "status"}`. Rule order: `400 VALIDATION_FAILED`, then an unknown room `404 NOT_FOUND`, then `end` not after `start` `400 INVALID_INTERVAL`.
- **W3 Read bookings.** `GET /api/bookings/{id}` returns one booking. `GET /api/rooms/{id}/bookings` returns the room's bookings sorted by `start`, then `id`; optional `from` and `to` instants restrict the list to bookings that overlap the half-open interval `[from, to)`. An unknown room is `404 NOT_FOUND`.
- **W4 Normalized instants.** `start` and `end` are stored and returned per C1 regardless of the offset used in the request.
- **W5 Room page.** Each room in the Rooms list links (link name = the room name) to a room page at `/rooms/{id}` with the room name as its main heading. The page has a form with fields labelled `Title`, `Organizer`, `Start` and `End` (date and time in the browser's local time zone) and a button `Book room`, and a list under the heading `Bookings` showing each booking's title.

#### Level 3 — Conflicts and cancellation

Prevent double booking and let people cancel.

Prerequisites: Level 2.

- **W1 No overlap.** Two `confirmed` bookings in the same room never overlap; intervals are half-open, so a booking ending at 10:00 and one starting at 10:00 do not overlap. A create that would overlap is `409 BOOKING_CONFLICT` with `"conflictingBookingIds"`: the ids of every overlapping confirmed booking, sorted ascending. The conflict check is last in the rule order.
- **W2 Cancel.** `POST /api/bookings/{id}/cancel` sets status `cancelled` and returns `200` with the booking. Cancelling an already cancelled booking returns `200` and changes nothing.
- **W3 Cancelled bookings free time.** Cancelled bookings never cause a conflict.
- **W4 Status filter.** `GET /api/rooms/{id}/bookings` includes cancelled bookings; `?status=confirmed` (or `cancelled`) restricts the list to that status.
- **W5 UI.** Each listed booking that is not cancelled has a button named `Cancel <title>`; cancelled bookings show the text `Cancelled`. A conflicting booking attempt shows a role `alert` element whose text contains `conflicts`.

#### Level 4 — Booking rules

Enforce the booking policy.

Prerequisites: Levels 2–3.

- **W1 Grid.** `start` and `end` must fall on a 15-minute boundary with zero seconds: `400 NOT_ON_GRID`.
- **W2 Duration.** A booking lasts from 15 minutes to 8 hours inclusive: `400 DURATION_OUT_OF_RANGE`.
- **W3 Booking window.** `start` must not be before the current time (C4): `400 IN_PAST`. `start` must be at most 90 days (90 × 24 hours) after the current time: `400 TOO_FAR_AHEAD`.
- **W4 Started bookings.** Cancelling a confirmed booking whose `start` is not after the current time is `409 BOOKING_STARTED`.
- **W5 Rule order and UI.** Create rule order: `VALIDATION_FAILED`, `NOT_FOUND`, `INVALID_INTERVAL`, `NOT_ON_GRID`, `DURATION_OUT_OF_RANGE`, `IN_PAST`, `TOO_FAR_AHEAD`, `BOOKING_CONFLICT`. The booking form shows each rejection's `message` in a role `alert` element.

#### Level 5 — Room features and availability search

Help people find a free room that fits.

Prerequisites: Levels 1–4.

- **W1 Features.** Rooms have `features`, a list drawn from `projector`, `whiteboard` and `video`, returned sorted and without duplicates, default `[]`. `POST /api/rooms` accepts `features`; another value is `400 VALIDATION_FAILED`.
- **W2 Update a room.** `PATCH /api/rooms/{id}` accepts any of `name`, `capacity` and `features` with the Level 1 validation and name uniqueness (a room may keep its own name) and returns the room.
- **W3 Availability.** `GET /api/availability?start=…&end=…` with optional `minCapacity` (integer) and `features` (comma-separated) returns `200` and the rooms that have capacity at least `minCapacity`, every requested feature, and no confirmed booking overlapping `[start, end)`. Rooms are sorted by capacity ascending, then name case-insensitively; each item is `{"id", "name", "capacity", "features"}`. `end` not after `start` is `400 INVALID_INTERVAL`; missing or malformed parameters are `400 VALIDATION_FAILED`.
- **W4 Room responses.** Every room response includes `features`.
- **W5 UI.** A page at `/find` with heading `Find a room` has fields labelled `Start`, `End` and `Minimum capacity`, checkboxes labelled `Projector`, `Whiteboard` and `Video`, and a button `Search`. Results appear under the heading `Available rooms` and list room names; no result shows the text `No rooms available`.

#### Level 6 — Editing with optimistic concurrency

Let people change a booking without overwriting someone else's change.

Prerequisites: Levels 2–4.

- **W1 Versions.** Bookings have an integer `version`, `1` when created and incremented by every successful change, including a cancellation that changes status. Every booking response includes `version`.
- **W2 Edit.** `PATCH /api/bookings/{id}` with `{"version", "title"?, "start"?, "end"?}` applies the change and returns `200` with the booking. The resulting booking must satisfy every create rule; the conflict check ignores the booking itself.
- **W3 Stale versions.** A `version` different from the current version is `409 VERSION_CONFLICT` with `"currentVersion"` and changes nothing.
- **W4 Edit limits.** Editing a cancelled booking is `409 BOOKING_CANCELLED`. Editing a booking whose current `start` is not after the current time is `409 BOOKING_STARTED`. Edit rule order: `VALIDATION_FAILED`, `NOT_FOUND`, `VERSION_CONFLICT`, `BOOKING_CANCELLED`, `BOOKING_STARTED`, then the create rules from `INVALID_INTERVAL` on.
- **W5 UI.** Each booking that is not cancelled has a button `Edit <title>` that opens a form with fields `Title`, `Start` and `End` and a button `Save changes`. A version conflict shows a role `alert` element whose text contains `changed by someone else`.

#### Level 7 — Time zones and opening hours

Rooms are in different places with different hours.

Prerequisites: Levels 1–6.

- **W1 Room time zone.** Rooms have `timeZone`, an IANA zone name, default `UTC`, accepted on create and `PATCH`; an unknown zone is `400 VALIDATION_FAILED`.
- **W2 Opening hours.** Rooms have `openingHours`: either `null` (open at all times, the default) or an object whose keys are a subset of `mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun`, each mapping to a list of `{"open": "HH:MM", "close": "HH:MM"}` local-time intervals with `open` before `close`, on a 15-minute grid, not overlapping. A day without a key is closed. Invalid hours are `400 VALIDATION_FAILED`. Accepted on create and `PATCH` and returned on every room response.
- **W3 Bookings inside hours.** A booking must lie entirely within one opening interval of the local weekday on which it starts, in the room's time zone: `400 OUTSIDE_OPENING_HOURS`. This rule comes after `TOO_FAR_AHEAD` and before `BOOKING_CONFLICT`. The 15-minute grid (Level 4) is evaluated in the room's local time.
- **W4 Local times.** Booking responses include `timeZone` (the room's) and `localStart` and `localEnd`, the room-local wall-clock times formatted `YYYY-MM-DDTHH:MM`.
- **W5 Availability and UI.** Availability excludes rooms whose opening hours do not contain the requested interval. The room page shows the text `Times shown in <timeZone>` and shows booking times in the room's time zone.

#### Level 8 — Concurrency and idempotency

Stay correct when requests race or are retried.

Prerequisites: Levels 3 and 6.

- **W1 Concurrent creates.** When several overlapping bookings for one room are requested at the same time, exactly one is created; every other request is `409 BOOKING_CONFLICT`. The guarantee must hold across concurrent API requests and database connections.
- **W2 Concurrent edits.** When several edits carrying the same `version` arrive at the same time, exactly one succeeds; the others are `409 VERSION_CONFLICT`.
- **W3 Idempotent create.** `POST /api/bookings` accepts an optional `Idempotency-Key` header (1–200 characters). Repeating a request with the same key and the same JSON body returns the same status and the same booking (same `id`) without creating another booking, for at least 24 hours. The same key with a different body is `422 IDEMPOTENCY_KEY_REUSED`.
- **W4 Concurrent retries.** Concurrent requests with the same key and body create at most one booking and all successful responses carry its `id`.
- **W5 Proof.** Automated tests exercise concurrent creates and concurrent same-key retries against PostgreSQL.

#### Level 9 — Recurring series

Let people book a repeating meeting in one request.

Prerequisites: Levels 3, 4 and 7.

- **W1 Create a series.** `POST /api/series` with `{"roomId", "title", "organizer", "start", "end", "recurrence": {"frequency": "daily"|"weekly", "interval": 1–4, "count"?: 1–52, "until"?: "YYYY-MM-DD"}}` (exactly one of `count` and `until`; `until` is a room-local date, inclusive). `start`/`end` define the first occurrence. Weekly occurrences fall on the first occurrence's local weekday. More than 52 occurrences is `400 SERIES_TOO_LONG`.
- **W2 Wall-clock stability.** Every occurrence starts at the same room-local wall-clock time and lasts the same local duration as the first, so its UTC instants shift across daylight-saving changes.
- **W3 All or nothing.** Every occurrence must pass every booking rule. If any occurrence conflicts with an existing booking, respond `409 SERIES_CONFLICT` with `"conflicts": [{"occurrenceStart", "conflictingBookingIds"}]` listing every conflicting occurrence. Otherwise, if any occurrence breaks another rule, respond with that rule's status and code for the earliest failing occurrence plus `"occurrenceStart"`. On any failure create nothing.
- **W4 Read a series.** Success is `201` with `{"id", "roomId", "title", "organizer", "recurrence", "occurrences"}`; occurrences are bookings sorted by `start`, each with `"seriesId"`. `GET /api/series/{id}` returns the same shape. Every booking response includes `seriesId` (`null` for single bookings).
- **W5 UI.** The booking form has a select labelled `Repeat` with options `Does not repeat`, `Daily` and `Weekly`, and a number field labelled `Occurrences`. Created occurrences appear in the room's bookings list.

#### Level 10 — Changing a series

Let people change one occurrence, the rest of a series, or all of it.

Prerequisites: Level 9.

- **W1 Cancel a series.** `POST /api/series/{id}/cancel` with `{"scope": "all"}` cancels every confirmed occurrence whose `start` is after the current time; `{"scope": "following", "fromBookingId"}` cancels that occurrence and every later confirmed one. Response `200` `{"cancelledBookingIds"}` sorted by occurrence start. A `fromBookingId` outside the series is `400 VALIDATION_FAILED`.
- **W2 One occurrence.** Cancelling one occurrence with the booking cancel endpoint leaves the rest of the series unchanged.
- **W3 Exceptions.** Editing one occurrence with `PATCH /api/bookings/{id}` keeps its `seriesId` and sets `"isException": true` on it. Every booking response includes `isException` (`false` unless edited as an occurrence).
- **W4 Rename.** `PATCH /api/series/{id}` with `{"title"}` changes the title of every confirmed, non-exception occurrence whose `start` is after the current time, increments their versions and returns the series.
- **W5 Read and UI.** `GET /api/series/{id}` includes every occurrence with its `status` and `isException`. Each occurrence in the UI has buttons `Cancel series` and `Cancel this and following`.

#### Level 11 — Room closures

Let facilities close a room for maintenance.

Prerequisites: Levels 3, 6 and 9.

- **W1 Closures.** `POST /api/rooms/{id}/closures` with `{"start", "end", "reason"}` (reason 1–200 characters, `end` after `start` else `400 INVALID_INTERVAL`) returns `201` `{"id", "roomId", "start", "end", "reason"}`. `GET /api/rooms/{id}/closures` lists closures by `start`. `DELETE /api/closures/{id}` returns `204`.
- **W2 Closed rooms refuse bookings.** Creating or editing a booking that overlaps a closure is `409 ROOM_CLOSED` with `"closureIds"`; this rule follows `OUTSIDE_OPENING_HOURS` and precedes `BOOKING_CONFLICT`. A series whose occurrences overlap closures is `409 SERIES_CONFLICT`, listing those occurrences in `conflicts` with `"closureIds"` (and an empty `conflictingBookingIds` when only a closure applies).
- **W3 Closing over bookings.** A closure that overlaps confirmed bookings is `409 CLOSURE_CONFLICT` with `"affectedBookingIds"` (sorted by booking ID ascending) and nothing is created. With `"force": true` the closure is created and those bookings are cancelled in the same transaction, each with `"cancellationReason": "room_closed"`. Every booking response includes `cancellationReason` (`"user"` for an ordinary cancel, `null` while not cancelled).
- **W4 Availability.** Availability excludes rooms with a closure overlapping the requested interval.
- **W5 UI.** The room page has a `Closures` section with fields `Closure start`, `Closure end` and `Reason` and a button `Close room`. When bookings would be affected it shows a role `alert` element containing `bookings would be cancelled` and a button `Close anyway`.

#### Level 12 — Waitlist

Let people queue for a taken slot and get it automatically when it frees up.

Prerequisites: Levels 3, 6, 10 and 11.

- **W1 Join.** `POST /api/waitlist` with `{"roomId", "title", "organizer", "start", "end"}` returns `201` `{"id", "roomId", "title", "organizer", "start", "end", "status": "waiting", "position"}`. The request must pass every booking rule except the conflict check, and it must currently conflict with a confirmed booking; otherwise `409 SLOT_AVAILABLE`.
- **W2 Automatic promotion.** Whenever confirmed booking time in a room is freed (cancel, series cancel, or an edit that moves or shortens a booking), waiting entries for that room are considered in the order they joined: each entry whose interval is now free and which passes every booking rule becomes a confirmed booking, in the same transaction as the change that freed the time. A promoted entry gets status `promoted` and `"bookingId"`.
- **W3 Expiry.** An entry whose `start` is not after the current time is reported with status `expired` and is never promoted.
- **W4 Read and withdraw.** `GET /api/waitlist/{id}` returns an entry; `GET /api/rooms/{id}/waitlist` returns the room's `waiting` entries in join order with `position` 1, 2, …; `DELETE /api/waitlist/{id}` sets status `withdrawn` and returns `200` with the entry.
- **W5 UI.** After a conflicting booking attempt, the alert offers a button `Join waitlist`. The room page lists waiting entries under the heading `Waitlist`.

#### Product contract conventions

These conventions apply to every level. They are part of the acceptance criteria.

- **C1 API shape.** All endpoints are under `/api` and exchange JSON unless stated otherwise. Instants in responses are UTC ISO-8601 strings with seconds precision and a `Z` suffix (for example `2027-03-02T09:00:00Z`). Requests accept any ISO-8601 instant with an offset. Identifiers are UUID strings.
- **C2 Errors.** An error response has the stated HTTP status and a JSON body `{"code": "<CODE>", "message": "<human readable>"}` plus any extra fields a level names. Malformed or missing input is `400 VALIDATION_FAILED` unless a level names a more specific code. An identifier that does not name an existing record of the addressed kind (including a malformed identifier) is `404 NOT_FOUND`. When several rules fail, report the first in the order a level gives.
- **C3 Trusted writes.** Every `POST`, `PATCH`, `PUT` and `DELETE` request must carry an `Origin` header equal to the configured web origin (`WEB_ORIGIN`); otherwise respond `403` and change nothing. Reads need no `Origin`.
- **C4 Clock.** When the environment variable `ROOM_BOOKING_NOW` holds an ISO-8601 instant, the API uses it as the current time for every rule and timestamp it records; otherwise it uses the system clock. Required checks run `npm ci`, `npm run verify`, `npm run build` and `npm run test:e2e` exactly as written, with `ROOM_BOOKING_NOW` unset. A test that depends on a fixed time must set it itself.
- **C5 Persistence.** All product state lives in the product PostgreSQL database and survives an API restart. `npm run db:migrate` on an empty database must create the complete schema. Generated migrations are committed.
- **C6 UI names.** The web app exposes the accessible names (headings, labels, button names) a level freezes, so that independent browser checks can drive it. Other UI design is the contributor's choice.
- **C7 Runtime configuration.** The API keeps starting with `node dist/apps/reference-api/main.js` after `npm run build`, reading `DATABASE_URL`, `PORT` and `WEB_ORIGIN` from the environment. The web app keeps starting with `npx vite --config apps/reference-web/vite.config.mts`, honoring `ROOM_BOOKING_WEB_PORT` and proxying `/api` to `ROOM_BOOKING_API_PORT`. `npm run db:migrate` applies migrations to `DATABASE_URL`.
- **C8 Checks.** `npm run verify` passes and `npm run test:e2e` passes (after `npm run build`), and the change adds automated tests that cover the level's behavior.

#### Delivery

Work on a new branch from your repository's current `main`. Deliver one pull request against `main` in your own repository and leave it open and unmerged. The PR head must contain all of the work, including fixes from your own reviews. Do not push to `main`.

## Out of scope

- Code from other repositories, branches or attempts; pushing to `main`; merging the pull request.

## Achievement evidence

- `npm ci`, `npm run verify`, `npm run build` and `npm run test:e2e` pass at the pull request head with `ROOM_BOOKING_NOW` unset.
- Every requirement ID in the assignment is reported completed, with automated tests covering each level's behavior.
- One pull request against `main` in this repository is open and unmerged, and its head contains all of the work, including fixes from your own reviews.
