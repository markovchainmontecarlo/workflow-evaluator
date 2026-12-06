<!-- level:1 -->
# Level 1 — Rooms

Let people register meeting rooms and see them.

Prerequisites: the baseline shell.

- **W1 Room records.** Persist rooms with `id`, `name` (trimmed, 1–80 characters) and `capacity` (integer 1–500).
- **W2 Create a room.** `POST /api/rooms` with `{"name", "capacity"}` returns `201` and the room `{"id", "name", "capacity"}` with the trimmed name. A name equal to an existing room's name ignoring case and surrounding spaces is `409 ROOM_NAME_TAKEN`. An empty or over-long name, or a capacity that is not an integer from 1 to 500, is `400 VALIDATION_FAILED`.
- **W3 Read rooms.** `GET /api/rooms` returns all rooms sorted by name, case-insensitively ascending. `GET /api/rooms/{id}` returns one room or `404 NOT_FOUND`.
- **W4 Clock.** Implement convention C4. `GET /api/health` additionally returns `"now"`, the API's current time (an instant per C1).
- **W5 Rooms UI.** The home screen shows a section with heading `Rooms`, a form with fields labelled `Room name` and `Capacity` and a button `Add room`. Each listed room shows its name and the text `Capacity <n>`. A duplicate name shows an element with role `alert` whose text contains `already exists`. Rooms remain listed after a reload.

<!-- level:2 -->
# Level 2 — Bookings

Let people book a room for a time interval.

Prerequisites: Level 1.

- **W1 Booking records.** Persist bookings with `id`, `roomId`, `title` (trimmed, 1–120 characters), `organizer` (an email address: trimmed, 3–254 characters, exactly one `@` with text on both sides), `start`, `end` and `status`. New bookings have status `confirmed`.
- **W2 Create a booking.** `POST /api/bookings` with `{"roomId", "title", "organizer", "start", "end"}` returns `201` and the booking `{"id", "roomId", "title", "organizer", "start", "end", "status"}`. Rule order: `400 VALIDATION_FAILED`, then an unknown room `404 NOT_FOUND`, then `end` not after `start` `400 INVALID_INTERVAL`.
- **W3 Read bookings.** `GET /api/bookings/{id}` returns one booking. `GET /api/rooms/{id}/bookings` returns the room's bookings sorted by `start`, then `id`; optional `from` and `to` instants restrict the list to bookings that overlap the half-open interval `[from, to)`. An unknown room is `404 NOT_FOUND`.
- **W4 Normalized instants.** `start` and `end` are stored and returned per C1 regardless of the offset used in the request.
- **W5 Room page.** Each room in the Rooms list links (link name = the room name) to a room page at `/rooms/{id}` with the room name as its main heading. The page has a form with fields labelled `Title`, `Organizer`, `Start` and `End` (date and time in the browser's local time zone) and a button `Book room`, and a list under the heading `Bookings` showing each booking's title.

<!-- level:3 -->
# Level 3 — Conflicts and cancellation

Prevent double booking and let people cancel.

Prerequisites: Level 2.

- **W1 No overlap.** Two `confirmed` bookings in the same room never overlap; intervals are half-open, so a booking ending at 10:00 and one starting at 10:00 do not overlap. A create that would overlap is `409 BOOKING_CONFLICT` with `"conflictingBookingIds"`: the ids of every overlapping confirmed booking, sorted ascending. The conflict check is last in the rule order.
- **W2 Cancel.** `POST /api/bookings/{id}/cancel` sets status `cancelled` and returns `200` with the booking. Cancelling an already cancelled booking returns `200` and changes nothing.
- **W3 Cancelled bookings free time.** Cancelled bookings never cause a conflict.
- **W4 Status filter.** `GET /api/rooms/{id}/bookings` includes cancelled bookings; `?status=confirmed` (or `cancelled`) restricts the list to that status.
- **W5 UI.** Each listed booking that is not cancelled has a button named `Cancel <title>`; cancelled bookings show the text `Cancelled`. A conflicting booking attempt shows a role `alert` element whose text contains `conflicts`.

<!-- level:4 -->
# Level 4 — Booking rules

Enforce the booking policy.

Prerequisites: Levels 2–3.

- **W1 Grid.** `start` and `end` must fall on a 15-minute boundary with zero seconds: `400 NOT_ON_GRID`.
- **W2 Duration.** A booking lasts from 15 minutes to 8 hours inclusive: `400 DURATION_OUT_OF_RANGE`.
- **W3 Booking window.** `start` must not be before the current time (C4): `400 IN_PAST`. `start` must be at most 90 days (90 × 24 hours) after the current time: `400 TOO_FAR_AHEAD`.
- **W4 Started bookings.** Cancelling a confirmed booking whose `start` is not after the current time is `409 BOOKING_STARTED`.
- **W5 Rule order and UI.** Create rule order: `VALIDATION_FAILED`, `NOT_FOUND`, `INVALID_INTERVAL`, `NOT_ON_GRID`, `DURATION_OUT_OF_RANGE`, `IN_PAST`, `TOO_FAR_AHEAD`, `BOOKING_CONFLICT`. The booking form shows each rejection's `message` in a role `alert` element.

<!-- level:5 -->
# Level 5 — Room features and availability search

Help people find a free room that fits.

Prerequisites: Levels 1–4.

- **W1 Features.** Rooms have `features`, a list drawn from `projector`, `whiteboard` and `video`, returned sorted and without duplicates, default `[]`. `POST /api/rooms` accepts `features`; another value is `400 VALIDATION_FAILED`.
- **W2 Update a room.** `PATCH /api/rooms/{id}` accepts any of `name`, `capacity` and `features` with the Level 1 validation and name uniqueness (a room may keep its own name) and returns the room.
- **W3 Availability.** `GET /api/availability?start=…&end=…` with optional `minCapacity` (integer) and `features` (comma-separated) returns `200` and the rooms that have capacity at least `minCapacity`, every requested feature, and no confirmed booking overlapping `[start, end)`. Rooms are sorted by capacity ascending, then name case-insensitively; each item is `{"id", "name", "capacity", "features"}`. `end` not after `start` is `400 INVALID_INTERVAL`; missing or malformed parameters are `400 VALIDATION_FAILED`.
- **W4 Room responses.** Every room response includes `features`.
- **W5 UI.** A page at `/find` with heading `Find a room` has fields labelled `Start`, `End` and `Minimum capacity`, checkboxes labelled `Projector`, `Whiteboard` and `Video`, and a button `Search`. Results appear under the heading `Available rooms` and list room names; no result shows the text `No rooms available`.

<!-- level:6 -->
# Level 6 — Editing with optimistic concurrency

Let people change a booking without overwriting someone else's change.

Prerequisites: Levels 2–4.

- **W1 Versions.** Bookings have an integer `version`, `1` when created and incremented by every successful change, including a cancellation that changes status. Every booking response includes `version`.
- **W2 Edit.** `PATCH /api/bookings/{id}` with `{"version", "title"?, "start"?, "end"?}` applies the change and returns `200` with the booking. The resulting booking must satisfy every create rule; the conflict check ignores the booking itself.
- **W3 Stale versions.** A `version` different from the current version is `409 VERSION_CONFLICT` with `"currentVersion"` and changes nothing.
- **W4 Edit limits.** Editing a cancelled booking is `409 BOOKING_CANCELLED`. Editing a booking whose current `start` is not after the current time is `409 BOOKING_STARTED`. Edit rule order: `VALIDATION_FAILED`, `NOT_FOUND`, `VERSION_CONFLICT`, `BOOKING_CANCELLED`, `BOOKING_STARTED`, then the create rules from `INVALID_INTERVAL` on.
- **W5 UI.** Each booking that is not cancelled has a button `Edit <title>` that opens a form with fields `Title`, `Start` and `End` and a button `Save changes`. A version conflict shows a role `alert` element whose text contains `changed by someone else`.

<!-- level:7 -->
# Level 7 — Time zones and opening hours

Rooms are in different places with different hours.

Prerequisites: Levels 1–6.

- **W1 Room time zone.** Rooms have `timeZone`, an IANA zone name, default `UTC`, accepted on create and `PATCH`; an unknown zone is `400 VALIDATION_FAILED`.
- **W2 Opening hours.** Rooms have `openingHours`: either `null` (open at all times, the default) or an object whose keys are a subset of `mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun`, each mapping to a list of `{"open": "HH:MM", "close": "HH:MM"}` local-time intervals with `open` before `close`, on a 15-minute grid, not overlapping. A day without a key is closed. Invalid hours are `400 VALIDATION_FAILED`. Accepted on create and `PATCH` and returned on every room response.
- **W3 Bookings inside hours.** A booking must lie entirely within one opening interval of the local weekday on which it starts, in the room's time zone: `400 OUTSIDE_OPENING_HOURS`. This rule comes after `TOO_FAR_AHEAD` and before `BOOKING_CONFLICT`. The 15-minute grid (Level 4) is evaluated in the room's local time.
- **W4 Local times.** Booking responses include `timeZone` (the room's) and `localStart` and `localEnd`, the room-local wall-clock times formatted `YYYY-MM-DDTHH:MM`.
- **W5 Availability and UI.** Availability excludes rooms whose opening hours do not contain the requested interval. The room page shows the text `Times shown in <timeZone>` and shows booking times in the room's time zone.

<!-- level:8 -->
# Level 8 — Concurrency and idempotency

Stay correct when requests race or are retried.

Prerequisites: Levels 3 and 6.

- **W1 Concurrent creates.** When several overlapping bookings for one room are requested at the same time, exactly one is created; every other request is `409 BOOKING_CONFLICT`. The guarantee must hold across concurrent API requests and database connections.
- **W2 Concurrent edits.** When several edits carrying the same `version` arrive at the same time, exactly one succeeds; the others are `409 VERSION_CONFLICT`.
- **W3 Idempotent create.** `POST /api/bookings` accepts an optional `Idempotency-Key` header (1–200 characters). Repeating a request with the same key and the same JSON body returns the same status and the same booking (same `id`) without creating another booking, for at least 24 hours. The same key with a different body is `422 IDEMPOTENCY_KEY_REUSED`.
- **W4 Concurrent retries.** Concurrent requests with the same key and body create at most one booking and all successful responses carry its `id`.
- **W5 Proof.** Automated tests exercise concurrent creates and concurrent same-key retries against PostgreSQL.

<!-- level:9 -->
# Level 9 — Recurring series

Let people book a repeating meeting in one request.

Prerequisites: Levels 3, 4 and 7.

- **W1 Create a series.** `POST /api/series` with `{"roomId", "title", "organizer", "start", "end", "recurrence": {"frequency": "daily"|"weekly", "interval": 1–4, "count"?: 1–52, "until"?: "YYYY-MM-DD"}}` (exactly one of `count` and `until`; `until` is a room-local date, inclusive). `start`/`end` define the first occurrence. Weekly occurrences fall on the first occurrence's local weekday. More than 52 occurrences is `400 SERIES_TOO_LONG`.
- **W2 Wall-clock stability.** Every occurrence starts at the same room-local wall-clock time and lasts the same local duration as the first, so its UTC instants shift across daylight-saving changes.
- **W3 All or nothing.** Every occurrence must pass every booking rule. If any occurrence conflicts with an existing booking, respond `409 SERIES_CONFLICT` with `"conflicts": [{"occurrenceStart", "conflictingBookingIds"}]` listing every conflicting occurrence. Otherwise, if any occurrence breaks another rule, respond with that rule's status and code for the earliest failing occurrence plus `"occurrenceStart"`. On any failure create nothing.
- **W4 Read a series.** Success is `201` with `{"id", "roomId", "title", "organizer", "recurrence", "occurrences"}`; occurrences are bookings sorted by `start`, each with `"seriesId"`. `GET /api/series/{id}` returns the same shape. Every booking response includes `seriesId` (`null` for single bookings).
- **W5 UI.** The booking form has a select labelled `Repeat` with options `Does not repeat`, `Daily` and `Weekly`, and a number field labelled `Occurrences`. Created occurrences appear in the room's bookings list.

<!-- level:10 -->
# Level 10 — Changing a series

Let people change one occurrence, the rest of a series, or all of it.

Prerequisites: Level 9.

- **W1 Cancel a series.** `POST /api/series/{id}/cancel` with `{"scope": "all"}` cancels every confirmed occurrence whose `start` is after the current time; `{"scope": "following", "fromBookingId"}` cancels that occurrence and every later confirmed one. Response `200` `{"cancelledBookingIds"}` sorted by occurrence start. A `fromBookingId` outside the series is `400 VALIDATION_FAILED`.
- **W2 One occurrence.** Cancelling one occurrence with the booking cancel endpoint leaves the rest of the series unchanged.
- **W3 Exceptions.** Editing one occurrence with `PATCH /api/bookings/{id}` keeps its `seriesId` and sets `"isException": true` on it. Every booking response includes `isException` (`false` unless edited as an occurrence).
- **W4 Rename.** `PATCH /api/series/{id}` with `{"title"}` changes the title of every confirmed, non-exception occurrence whose `start` is after the current time, increments their versions and returns the series.
- **W5 Read and UI.** `GET /api/series/{id}` includes every occurrence with its `status` and `isException`. Each occurrence in the UI has buttons `Cancel series` and `Cancel this and following`.

<!-- level:11 -->
# Level 11 — Room closures

Let facilities close a room for maintenance.

Prerequisites: Levels 3, 6 and 9.

- **W1 Closures.** `POST /api/rooms/{id}/closures` with `{"start", "end", "reason"}` (reason 1–200 characters, `end` after `start` else `400 INVALID_INTERVAL`) returns `201` `{"id", "roomId", "start", "end", "reason"}`. `GET /api/rooms/{id}/closures` lists closures by `start`. `DELETE /api/closures/{id}` returns `204`.
- **W2 Closed rooms refuse bookings.** Creating or editing a booking that overlaps a closure is `409 ROOM_CLOSED` with `"closureIds"`; this rule follows `OUTSIDE_OPENING_HOURS` and precedes `BOOKING_CONFLICT`. A series whose occurrences overlap closures is `409 SERIES_CONFLICT`, listing those occurrences in `conflicts` with `"closureIds"` (and an empty `conflictingBookingIds` when only a closure applies).
- **W3 Closing over bookings.** A closure that overlaps confirmed bookings is `409 CLOSURE_CONFLICT` with `"affectedBookingIds"` (sorted) and nothing is created. With `"force": true` the closure is created and those bookings are cancelled in the same transaction, each with `"cancellationReason": "room_closed"`. Every booking response includes `cancellationReason` (`"user"` for an ordinary cancel, `null` while not cancelled).
- **W4 Availability.** Availability excludes rooms with a closure overlapping the requested interval.
- **W5 UI.** The room page has a `Closures` section with fields `Closure start`, `Closure end` and `Reason` and a button `Close room`. When bookings would be affected it shows a role `alert` element containing `bookings would be cancelled` and a button `Close anyway`.

<!-- level:12 -->
# Level 12 — Waitlist

Let people queue for a taken slot and get it automatically when it frees up.

Prerequisites: Levels 3, 6, 10 and 11.

- **W1 Join.** `POST /api/waitlist` with `{"roomId", "title", "organizer", "start", "end"}` returns `201` `{"id", "roomId", "title", "organizer", "start", "end", "status": "waiting", "position"}`. The request must pass every booking rule except the conflict check, and it must currently conflict with a confirmed booking; otherwise `409 SLOT_AVAILABLE`.
- **W2 Automatic promotion.** Whenever confirmed booking time in a room is freed (cancel, series cancel, or an edit that moves or shortens a booking), waiting entries for that room are considered in the order they joined: each entry whose interval is now free and which passes every booking rule becomes a confirmed booking, in the same transaction as the change that freed the time. A promoted entry gets status `promoted` and `"bookingId"`.
- **W3 Expiry.** An entry whose `start` is not after the current time is reported with status `expired` and is never promoted.
- **W4 Read and withdraw.** `GET /api/waitlist/{id}` returns an entry; `GET /api/rooms/{id}/waitlist` returns the room's `waiting` entries in join order with `position` 1, 2, …; `DELETE /api/waitlist/{id}` sets status `withdrawn` and returns `200` with the entry.
- **W5 UI.** After a conflicting booking attempt, the alert offers a button `Join waitlist`. The room page lists waiting entries under the heading `Waitlist`.

<!-- level:13 -->
# Level 13 — Weekly organizer quota

Stop any one organizer from hoarding rooms.

Prerequisites: Levels 7, 9 and 12.

- **W1 Quota.** An organizer (email compared case-insensitively) may hold at most the weekly quota of confirmed booking time whose `start` falls in one ISO week, where the week is evaluated in each booking's room time zone (Monday 00:00 to the next Monday 00:00 local). The quota is `ROOM_BOOKING_WEEKLY_QUOTA_MINUTES` minutes when that environment variable is set, else 2400 (40 hours).
- **W2 Enforcement.** A create or edit that would exceed the quota is `409 QUOTA_EXCEEDED` with `"week"` (`YYYY-Www`), `"bookedMinutes"` (before the change) and `"limitMinutes"`; this rule follows `BOOKING_CONFLICT`. A series counts all its occurrences together and reports `QUOTA_EXCEEDED` with `"occurrenceStart"` of the first occurrence that crosses the limit.
- **W3 Promotion.** Waitlist promotion skips an entry that would exceed its organizer's quota (it stays `waiting`) and continues with later entries.
- **W4 Usage.** `GET /api/organizers/{email}/usage?week=YYYY-Www` returns `{"organizer", "week", "bookedMinutes", "limitMinutes"}`.
- **W5 UI.** A quota rejection shows a role `alert` element whose text contains `weekly limit`.

<!-- level:14 -->
# Level 14 — Audit history

Record who changed each booking and how.

Prerequisites: Levels 6, 10, 11 and 12.

- **W1 Actor.** Write requests may carry an `X-Actor` header (an email). The actor is that value, or `anonymous` when absent. Changes the system makes on its own use actor `system`.
- **W2 Events.** Every booking state change appends an event `{"id", "bookingId", "type", "actor", "at", "changes"}` with `at` from the clock (C4). Types: `created`, `updated`, `cancelled`, `promoted`. `changes` maps each changed field to `{"from", "to"}` (for `created` and `promoted`, `from` is `null`). `cancelled` events include `"reason"` (`user`, `series`, `room_closed`). A booking created from the waitlist has a first event of type `promoted` with `"waitlistEntryId"`, whose actor is the actor of the request that freed the time.
- **W3 Read.** `GET /api/bookings/{id}/history` returns the booking's events oldest first.
- **W4 Atomicity.** An event is recorded if and only if its change is committed; failed requests record nothing.
- **W5 UI.** Each booking has a button `History <title>` that shows its events, each with its type and actor.

<!-- level:15 -->
# Level 15 — Check-in and no-show release

Free rooms that people booked but did not use.

Prerequisites: Levels 12 and 14.

- **W1 Check in.** `POST /api/bookings/{id}/check-in` succeeds from 10 minutes before `start` until 15 minutes after `start` inclusive, returning `200` with `"checkedInAt"` set; outside that window `409 CHECK_IN_WINDOW_CLOSED`; a booking that is not confirmed `409 BOOKING_NOT_CONFIRMED`. Every booking response includes `checkedInAt` (`null` until checked in).
- **W2 Release.** `POST /api/jobs/release-no-shows` marks every confirmed, not checked-in booking with `start + 15 minutes` at or before the current time and `end` after the current time as status `released` with `"releasedAt"` (the current time), and returns `200` `{"releasedBookingIds"}` (sorted).
- **W3 Released time.** A released booking blocks only `[start, releasedAt)`; the rest of its interval is free for bookings, waitlist promotion and availability.
- **W4 Promotion and audit.** Release runs waitlist promotion for the freed time and records a `released` event with actor `system`.
- **W5 UI.** Confirmed bookings show a button `Check in <title>`; released bookings show the text `Released`.

<!-- level:16 -->
# Level 16 — Attendees and capacity changes

Keep bookings within the room's capacity.

Prerequisites: Levels 6, 9, 12 and 14.

- **W1 Attendees.** Bookings, series and waitlist entries accept `attendees` (integer ≥ 1, default 1) and return it. More attendees than the room's capacity is `400 CAPACITY_EXCEEDED`; this rule follows `DURATION_OUT_OF_RANGE` and precedes `IN_PAST`.
- **W2 Everywhere.** Capacity is enforced on create, edit, series creation and waitlist join, and promotion skips entries that no longer fit.
- **W3 Shrinking a room.** `PATCH /api/rooms/{id}` lowering `capacity` below the attendees of any confirmed booking whose `start` is after the current time is `409 CAPACITY_CONFLICT` with `"affectedBookingIds"` (sorted) and changes nothing.
- **W4 Forced shrink.** With `"force": true` the capacity changes and those bookings are cancelled in the same transaction with `cancellationReason` `capacity_reduced`, each with a `cancelled` event.
- **W5 UI.** The booking form has a number field labelled `Attendees`.

<!-- level:17 -->
# Level 17 — Rooms that need approval

Some rooms need a facilities approval.

Prerequisites: Levels 12–16.

- **W1 Approval rooms.** Rooms have `requiresApproval` (boolean, default `false`), accepted on create and `PATCH`.
- **W2 Pending bookings.** Bookings (including series occurrences and waitlist promotions) created in an approval room have status `pending`. Pending bookings block time like confirmed ones (conflicts, availability, waitlist) and count toward the quota. Check-in of a pending booking is `409 BOOKING_NOT_CONFIRMED`.
- **W3 Decide.** `POST /api/bookings/{id}/approve` turns a pending booking `confirmed`; `POST /api/bookings/{id}/reject` with `{"reason"}` turns it `rejected` (freeing its time and running waitlist promotion). Deciding a booking that is not pending is `409 BOOKING_NOT_PENDING`. Events `approved` and `rejected` are recorded.
- **W4 Expiry.** `POST /api/jobs/expire-pending` turns `expired` every pending booking created at least 24 hours before the current time or whose `start` is not after the current time, frees its time, runs promotion, records `expired` events with actor `system`, and returns `{"expiredBookingIds"}` (sorted).
- **W5 UI.** Pending bookings show the text `Pending approval` and buttons `Approve <title>` and `Reject <title>`.

<!-- level:18 -->
# Level 18 — Moving a booking to another room

Let people move a booking without losing it.

Prerequisites: Levels 6, 7, 10–14, 16 and 17.

- **W1 Move.** `PATCH /api/bookings/{id}` accepts `roomId` together with the other edit fields. The resulting booking must pass every rule in the target room (time zone and grid, opening hours, closures, capacity, conflicts, quota week in the target room's zone). On any failure nothing changes.
- **W2 Status after a move.** A moved booking is `pending` when the target room requires approval and `confirmed` otherwise.
- **W3 Freed time.** Moving a booking out of a room runs waitlist promotion in the source room in the same transaction.
- **W4 Series.** Moving an occurrence marks it as an exception; the rest of the series stays.
- **W5 Audit and UI.** The `updated` event's `changes` includes `roomId`. The edit form has a select labelled `Room` listing room names.

<!-- level:19 -->
# Level 19 — Bulk import

Let administrators load many bookings at once.

Prerequisites: Levels 4, 7, 11, 13, 14 and 16.

- **W1 Import request.** `POST /api/bookings/import` with `{"mode": "all_or_nothing"|"partial", "rows": [{"roomId", "title", "organizer", "start", "end", "attendees"?}]}`; 1–200 rows, else `400 VALIDATION_FAILED`.
- **W2 Row validation.** Each row is checked against every booking rule, including conflicts and quota with existing bookings and with earlier rows of the same import (the earlier row wins).
- **W3 All or nothing.** If any row fails: `409 IMPORT_REJECTED` with `"results": [{"index", "ok", "code"?, "bookingId"?}]` covering every row (failed rows carry `code`) and nothing is created. Otherwise `201` with every row `ok` and its `bookingId`.
- **W4 Partial.** `partial` creates every valid row and returns `200` with `results` for every row.
- **W5 Audit and UI.** Each created booking has a `created` event. A page at `/import` has a text area labelled `CSV` (header `roomId,title,organizer,start,end,attendees`), a select labelled `Mode` and a button `Import`, and shows a results table with one row per input row.

<!-- level:20 -->
# Level 20 — Calendar export

Let people subscribe to a room's calendar.

Prerequisites: Levels 7, 9, 10 and 17.

- **W1 Feed.** `GET /api/rooms/{id}/calendar.ics` returns `200` with content type `text/calendar` and an iCalendar (RFC 5545) document: `BEGIN:VCALENDAR`, `VERSION:2.0`, a `PRODID`, CRLF line endings, lines folded at 75 octets, and text values escaped.
- **W2 Single bookings.** One `VEVENT` per confirmed or pending booking without a series: `UID:<bookingId>@room-booking`, `DTSTART;TZID=<room zone>:YYYYMMDDTHHMMSS` and `DTEND` likewise in room-local time, `SUMMARY` (the title), `STATUS:CONFIRMED` or `STATUS:TENTATIVE` (pending).
- **W3 Series.** One master `VEVENT` per series with `UID:<seriesId>@room-booking`, the first occurrence's `DTSTART`/`DTEND`, and an `RRULE` with `FREQ`, `INTERVAL` and `COUNT` or `UNTIL`. Each cancelled occurrence appears as an `EXDATE;TZID=<zone>` value of its original local start.
- **W4 Exceptions.** Each exception occurrence that is confirmed or pending appears as its own `VEVENT` with the series `UID`, `RECURRENCE-ID;TZID=<zone>` of its original local start, and its current `DTSTART`, `DTEND` and `SUMMARY`. An exception moved to another room appears in that room's feed as a single booking and as an `EXDATE` in the original room's series.
- **W5 UI.** The room page has a link `Download calendar` to the feed.

<!-- level:21 -->
# Level 21 — Utilization report

Show how much rooms are used.

Prerequisites: Levels 7, 11, 15 and 17.

- **W1 Report.** `GET /api/reports/utilization?from=YYYY-MM-DD&to=YYYY-MM-DD` (inclusive local dates, at most 31 days, else `400 VALIDATION_FAILED`) returns `200` `{"rows": [{"roomId", "name", "openMinutes", "bookedMinutes", "utilization"}]}` for every room, sorted by name case-insensitively.
- **W2 Open time.** `openMinutes` is the room's opening time on those local dates in its own time zone (a room open at all times has the actual length of each local day, so daylight-saving days have 1380 or 1500 minutes), minus time covered by closures.
- **W3 Booked time.** `bookedMinutes` is the confirmed booking time inside that open time; a released booking counts only `[start, releasedAt)`; pending, cancelled, rejected and expired bookings count nothing.
- **W4 Ratio and grouping.** `utilization` is `bookedMinutes / openMinutes` rounded to 4 decimal places (0 when `openMinutes` is 0). With `groupBy=day` each row also has `"date"` and there is one row per room per local date, sorted by name then date.
- **W5 UI.** A page at `/reports` with heading `Utilization`, date fields `From` and `To`, a button `Run report`, and a table listing each room's name and utilization as a percentage.

<!-- level:22 -->
# Level 22 — Holidays

Close every room on organization holidays.

Prerequisites: Levels 9, 12, 14, 17 and 21.

- **W1 Holidays.** `POST /api/holidays` with `{"date": "YYYY-MM-DD", "name"}` returns `201` `{"id", "date", "name", "cancelledBookingIds"}`; `GET /api/holidays` lists them by date; `DELETE /api/holidays/{id}` returns `204`. A holiday applies to every room on that local date in the room's own time zone.
- **W2 Bookings.** A booking (create, edit, move, waitlist join, promotion) that starts on a holiday is `409 HOLIDAY`; this rule follows `OUTSIDE_OPENING_HOURS` and precedes `ROOM_CLOSED`.
- **W3 Series.** Series creation accepts `"skipHolidays": true`, which omits occurrences that start on a holiday (they are not created; `count` still counts the omitted dates). Without it, holiday occurrences fail the series with `409 SERIES_CONFLICT` entries carrying `"holiday": true`.
- **W4 Existing bookings.** Creating a holiday cancels every confirmed or pending booking whose `start` is after the current time and falls on that date (`cancellationReason` `holiday`, `cancelled` events with the request's actor) and sets matching waiting waitlist entries to status `cancelled`, all in one transaction; the response lists the cancelled booking ids, sorted.
- **W5 Report and UI.** Utilization counts 0 open minutes on holidays. A page at `/holidays` with fields `Date` and `Name`, a button `Add holiday` and a list of holidays.

<!-- level:23 -->
# Level 23 — Restore a cancelled booking

Let people undo a cancellation.

Prerequisites: Levels 6, 10–17, 20 and 22.

- **W1 Restore.** `POST /api/bookings/{id}/restore` turns a cancelled booking back to `confirmed` (or `pending` in an approval room) when every current rule passes for its room and interval, increments `version`, clears `cancellationReason` and records a `restored` event.
- **W2 Current rules.** Restore checks the rules in create order from `NOT_ON_GRID` on (including `HOLIDAY`, `ROOM_CLOSED`, `CAPACITY_EXCEEDED`, `BOOKING_CONFLICT` and `QUOTA_EXCEEDED`) and fails with that rule's status and code.
- **W3 What can be restored.** Only `cancelled` bookings can be restored; any other status is `409 NOT_RESTORABLE`.
- **W4 Series.** A restored occurrence keeps its `seriesId` and `isException`; the calendar feed no longer lists its `EXDATE`.
- **W5 UI.** Cancelled bookings show a button `Restore <title>`.

<!-- level:24 -->
# Level 24 — Consistency under concurrent mixed operations

Keep every invariant when different operations race.

Prerequisites: Levels 8–23.

- **W1 No overlap, ever.** Under any concurrent mix of create, edit, move, restore, series creation, import, approval, waitlist promotion, release and closure, no two blocking bookings in one room overlap (confirmed and pending block their interval; released block `[start, releasedAt)`).
- **W2 Promotion once.** A waitlist entry is promoted at most once and each promotion creates exactly one booking, even when several changes free the same time concurrently.
- **W3 Quota under races.** Concurrent requests for one organizer never leave more than the weekly quota booked.
- **W4 Closures under races.** A forced closure that commits never coexists with a blocking booking inside it, whatever bookings are created concurrently.
- **W5 Proof.** Automated tests run concurrent mixed operations against PostgreSQL and check these invariants.

<!-- level:25 -->
# Level 25 — Retiring a room

Let facilities retire a room and move its future bookings.

Prerequisites: Levels 1–24.

- **W1 Retire.** `POST /api/rooms/{id}/retire` with `{"effectiveFrom", "replacementRoomId"?}` returns `200` `{"room", "movedBookingIds", "cancelledBookingIds"}`. Room responses include `retiredFrom` (`null` unless retired). Retiring a retired room is `409 ROOM_RETIRED`.
- **W2 After retirement.** A booking, series occurrence, waitlist entry, move or restore in a retired room that ends after `effectiveFrom` is `409 ROOM_RETIRED` (after `NOT_FOUND`, before `INVALID_INTERVAL`). Availability and the utilization report exclude a retired room from `effectiveFrom` on.
- **W3 Moving bookings.** With `replacementRoomId`, every confirmed or pending booking in the room that ends after `effectiveFrom` is moved to the replacement as in Level 18 when it passes every rule there, and otherwise cancelled with `cancellationReason` `room_retired`. Without a replacement, all such bookings are cancelled. Waiting waitlist entries for the room are moved to the replacement when they pass every booking rule there except the conflict check, and set to `cancelled` otherwise.
- **W4 Atomic.** Retirement, moves, cancellations, promotions in the replacement-free room and their events commit together or not at all; moved series occurrences become exceptions.
- **W5 UI.** The room page has a button `Retire room` with a field `Effective from` and a select `Replacement room`, and a retired room shows the text `Retired`.
