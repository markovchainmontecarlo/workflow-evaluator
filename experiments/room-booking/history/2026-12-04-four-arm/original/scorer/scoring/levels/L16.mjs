import { series } from './L09.mjs';
import { join, entry } from './L12.mjs';
import { history } from './L14.mjs';
export const scenarios = [
  { id: 'attendees', title: 'attendees default, limits and rule order', async run(t) {
    const room = await t.room({ capacity: 4 });
    t.eq((await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00')).attendees, 1, 'default 1');
    t.eq((await t.book(room, '2027-03-02T10:00', '2027-03-02T11:00', { attendees: 4 })).attendees, 4, 'at capacity');
    t.expect(await t.tryBook(room, '2027-03-02T11:00', '2027-03-02T12:00', { attendees: 5 }), 400, 'CAPACITY_EXCEEDED');
    t.expect(await t.tryBook(room, '2027-03-02T11:00', '2027-03-02T12:00', { attendees: 0 }), 400, 'VALIDATION_FAILED');
    t.expect(await t.tryBook(room, '2027-02-27T11:00', '2027-02-27T12:00', { attendees: 5 }), 400, 'CAPACITY_EXCEEDED', 'before IN_PAST');
    t.expect(await t.tryBook(room, '2027-03-02T11:00', '2027-03-02T20:00', { attendees: 5 }), 400, 'DURATION_OUT_OF_RANGE', 'after duration');
  } },
  { id: 'everywhere', title: 'edit, series and waitlist check capacity', async run(t) {
    const room = await t.room({ capacity: 4 });
    const a = await t.book(room, '2027-03-03T09:00', '2027-03-03T10:00', { attendees: 2 });
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, attendees: 5 }), 400, 'CAPACITY_EXCEEDED', 'edit');
    t.eq(t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, attendees: 3 }), 200).attendees, 3, 'edit ok');
    t.expect(await series(t, room, '2027-03-04T09:00', '2027-03-04T10:00', { frequency: 'daily', interval: 1, count: 2 }, { attendees: 9 }), 400, 'CAPACITY_EXCEEDED', 'series');
    const s = t.expect(await series(t, room, '2027-03-04T09:00', '2027-03-04T10:00', { frequency: 'daily', interval: 1, count: 2 }, { attendees: 4 }), 201);
    t.ok(s.occurrences.every((o) => o.attendees === 4), 'series attendees');
    t.expect(await join(t, room, '2027-03-03T09:00', '2027-03-03T10:00', { attendees: 5 }), 400, 'CAPACITY_EXCEEDED', 'waitlist');
    t.eq(t.expect(await join(t, room, '2027-03-03T09:00', '2027-03-03T10:00', { attendees: 2 }), 201).attendees, 2, 'waitlist attendees');
  } },
  { id: 'promotion', title: 'promotion skips entries that no longer fit', async run(t) {
    const room = await t.room({ capacity: 10 });
    const blocker = await t.book(room, '2027-03-05T09:00', '2027-03-05T10:00');
    const big = t.expect(await join(t, room, '2027-03-05T09:00', '2027-03-05T10:00', { attendees: 8 }), 201);
    const small = t.expect(await join(t, room, '2027-03-05T09:00', '2027-03-05T10:00', { attendees: 2 }), 201);
    t.expect(await t.patch(`/api/rooms/${room.id}`, { capacity: 5 }), 200);
    await t.cancel(blocker.id);
    t.eq([(await entry(t, big.id)).status, (await entry(t, small.id)).status], ['waiting', 'promoted'], 'big skipped');
  } },
  { id: 'shrink', title: 'capacity reduction conflicts unless forced', async run(t) {
    const room = await t.room({ capacity: 10 });
    const now = await t.book(room, '2027-03-01T08:00', '2027-03-01T09:00', { attendees: 9 });
    const a = await t.book(room, '2027-03-06T09:00', '2027-03-06T10:00', { attendees: 8 });
    const b = await t.book(room, '2027-03-06T10:00', '2027-03-06T11:00', { attendees: 6 });
    const c = await t.book(room, '2027-03-06T11:00', '2027-03-06T12:00', { attendees: 5 });
    const r = t.expect(await t.patch(`/api/rooms/${room.id}`, { capacity: 5 }), 409, 'CAPACITY_CONFLICT');
    t.eq(r.affectedBookingIds, [a.id, b.id].sort(), 'affected');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}`), 200).capacity, 10, 'unchanged');
    t.eq(t.expect(await t.patch(`/api/rooms/${room.id}`, { capacity: 5, force: true }, { 'X-Actor': 'fac@example.test' }), 200).capacity, 5, 'forced');
    for (const id of [a.id, b.id]) {
      const x = await t.booking(id);
      t.eq([x.status, x.cancellationReason], ['cancelled', 'capacity_reduced'], 'cancelled');
      t.eq((await history(t, id)).at(-1).type, 'cancelled', 'event');
    }
    t.eq([(await t.booking(c.id)).status, (await t.booking(now.id)).status], ['confirmed', 'confirmed'], 'others kept');
  } },
  { id: 'ui', ui: true, title: 'attendees field', async run(t) {
    const room = await t.room({ capacity: 6 });
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    const f = await t.scope('Book room');
    const title = `Team ${t.uid()}`;
    await f.getByLabel('Title', { exact: true }).fill(title);
    await f.getByLabel('Organizer', { exact: true }).fill('team@example.test');
    await f.getByLabel('Start', { exact: true }).fill('2027-03-17T09:00');
    await f.getByLabel('End', { exact: true }).fill('2027-03-17T10:00');
    await f.getByLabel('Attendees', { exact: true }).fill('3');
    await p.getByRole('button', { name: 'Book room' }).click();
    const b = await t.until(async () => t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).find((x) => x.title === title), 'booked');
    t.eq(b.attendees, 3, 'attendees via UI');
  } },
];
