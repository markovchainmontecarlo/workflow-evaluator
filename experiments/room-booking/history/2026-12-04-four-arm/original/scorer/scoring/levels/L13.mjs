import { Z } from '../lib.mjs';
import { series } from './L09.mjs';
import { join, entry } from './L12.mjs';
const env = { ROOM_BOOKING_WEEKLY_QUOTA_MINUTES: '180' };
export const scenarios = [
  { id: 'basic', env, title: 'weekly quota per organizer, case-insensitive, cancelled excluded', async run(t) {
    const room = await t.room(); const org = `quota${t.uid()}@example.test`;
    await t.book(room, '2027-03-02T09:00', '2027-03-02T11:00', { organizer: org });
    const one = await t.book(room, '2027-03-03T09:00', '2027-03-03T10:00', { organizer: org.toUpperCase() });
    const r = t.expect(await t.tryBook(room, '2027-03-04T09:00', '2027-03-04T09:15', { organizer: org }), 409, 'QUOTA_EXCEEDED');
    t.eq([r.week, r.bookedMinutes, r.limitMinutes], ['2027-W09', 180, 180], 'details');
    await t.book(room, '2027-03-08T09:00', '2027-03-08T12:00', { organizer: org });
    await t.cancel(one.id);
    await t.book(room, '2027-03-04T09:00', '2027-03-04T10:00', { organizer: org });
    const u = t.expect(await t.get(`/api/organizers/${encodeURIComponent(org.toUpperCase())}/usage?week=2027-W09`), 200);
    t.eq([u.week, u.bookedMinutes, u.limitMinutes], ['2027-W09', 180, 180], 'usage');
    t.eq(t.expect(await t.get(`/api/organizers/${encodeURIComponent(org)}/usage?week=2027-W10`), 200).bookedMinutes, 180, 'usage W10');
  } },
  { id: 'default', title: 'default limit is 2400 minutes', async run(t) {
    const room = await t.room(); const org = `def${t.uid()}@example.test`;
    for (const d of ['02', '03', '04', '05', '06']) await t.book(room, `2027-03-${d}T09:00`, `2027-03-${d}T17:00`, { organizer: org });
    const r = t.expect(await t.tryBook(room, '2027-03-07T09:00', '2027-03-07T09:15', { organizer: org }), 409, 'QUOTA_EXCEEDED');
    t.eq([r.bookedMinutes, r.limitMinutes], [2400, 2400], 'default limit');
  } },
  { id: 'edit-order', env, title: 'edits are checked; conflict precedes quota', async run(t) {
    const room = await t.room(); const org = `edit${t.uid()}@example.test`;
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T11:00', { organizer: org });
    const b = await t.book(room, '2027-03-02T12:00', '2027-03-02T13:00', { organizer: org });
    t.expect(await t.patch(`/api/bookings/${b.id}`, { version: 1, end: Z('2027-03-02T13:15') }), 409, 'QUOTA_EXCEEDED', 'edit');
    t.expect(await t.tryBook(room, '2027-03-02T10:00', '2027-03-02T10:30', { organizer: org }), 409, 'BOOKING_CONFLICT', 'conflict first');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, end: Z('2027-03-02T10:00') }), 200, undefined, 'shrinking ok');
  } },
  { id: 'local-week', env, title: 'week evaluated in the room time zone', async run(t) {
    const utc = await t.room(); const akl = await t.room({ timeZone: 'Pacific/Auckland' }); const org = `tz${t.uid()}@example.test`;
    await t.book(utc, '2027-03-02T09:00', '2027-03-02T12:00', { organizer: org });
    await t.book(akl, '2027-03-07T12:00', '2027-03-07T13:00', { organizer: org }); // Mon 01:00 NZDT, week W10
    const r = t.expect(await t.tryBook(utc, '2027-03-07T12:00', '2027-03-07T13:00', { organizer: org }), 409, 'QUOTA_EXCEEDED'); // Sunday W09
    t.eq(r.week, '2027-W09', 'week');
    t.eq(t.expect(await t.get(`/api/organizers/${encodeURIComponent(org)}/usage?week=2027-W10`), 200).bookedMinutes, 60, 'W10 usage');
  } },
  { id: 'series', env, title: 'series counts all occurrences', async run(t) {
    const room = await t.room(); const org = `ser${t.uid()}@example.test`;
    const r = t.expect(await series(t, room, '2027-03-02T09:00', '2027-03-02T10:00', { frequency: 'daily', interval: 1, count: 4 }, { organizer: org }), 409, 'QUOTA_EXCEEDED');
    t.sameInstant(r.occurrenceStart, '2027-03-05T09:00:00Z', 'crossing occurrence');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).length, 0, 'nothing created');
    t.expect(await series(t, room, '2027-03-02T09:00', '2027-03-02T10:00', { frequency: 'daily', interval: 1, count: 3 }, { organizer: org }), 201);
  } },
  { id: 'promotion', env, title: 'promotion skips entries over quota', async run(t) {
    const room = await t.room(); const other = await t.room(); const x = `x${t.uid()}@example.test`;
    const blocker = await t.book(room, '2027-03-04T09:00', '2027-03-04T11:00');
    const ex = t.expect(await join(t, room, '2027-03-04T09:00', '2027-03-04T11:00', { organizer: x }), 201);
    const ey = t.expect(await join(t, room, '2027-03-04T09:00', '2027-03-04T11:00'), 201);
    await t.book(other, '2027-03-02T09:00', '2027-03-02T11:00', { organizer: x });
    await t.cancel(blocker.id);
    t.eq([(await entry(t, ex.id)).status, (await entry(t, ey.id)).status], ['waiting', 'promoted'], 'x skipped, y promoted');
  } },
  { id: 'ui', ui: true, env, title: 'quota rejection alert mentions weekly limit', async run(t) {
    const room = await t.room();
    await t.book(room, '2027-03-02T09:00', '2027-03-02T12:00', { organizer: 'uiquota@example.test' });
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    const f = await t.scope('Book room');
    await f.getByLabel('Title', { exact: true }).fill('Over');
    await f.getByLabel('Organizer', { exact: true }).fill('uiquota@example.test');
    await f.getByLabel('Start', { exact: true }).fill('2027-03-03T09:00');
    await f.getByLabel('End', { exact: true }).fill('2027-03-03T10:00');
    await p.getByRole('button', { name: 'Book room' }).click();
    await p.getByRole('alert').filter({ hasText: 'weekly limit' }).first().waitFor();
  } },
];
