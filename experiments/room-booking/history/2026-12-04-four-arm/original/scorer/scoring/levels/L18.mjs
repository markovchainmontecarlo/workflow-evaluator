import { Z } from '../lib.mjs';
import { series } from './L09.mjs';
import { closure } from './L11.mjs';
import { join, entry } from './L12.mjs';
import { history } from './L14.mjs';
const move = (t, b, roomId, over = {}) => t.patch(`/api/bookings/${b.id}`, { version: b.version, roomId, ...over });
export const scenarios = [
  { id: 'move', title: 'move to another room frees source and promotes there', async run(t) {
    const src = await t.room(); const dst = await t.room({ timeZone: 'Europe/London' });
    const a = await t.book(src, '2027-03-02T09:00', '2027-03-02T10:00', {}, { 'X-Actor': 'mover@example.test' });
    const e = t.expect(await join(t, src, '2027-03-02T09:00', '2027-03-02T10:00'), 201);
    const m = t.expect(await move(t, a, dst.id, {}), 200);
    t.eq([m.roomId, m.status, m.version, m.timeZone, m.start], [dst.id, 'confirmed', 2, 'Europe/London', '2027-03-02T09:00:00Z'], 'moved');
    t.eq((await entry(t, e.id)).status, 'promoted', 'source promotion');
    const ev = (await history(t, a.id)).at(-1);
    t.eq([ev.type, ev.changes.roomId], ['updated', { from: src.id, to: dst.id }], 'audit roomId');
    const both = t.expect(await move(t, m, src.id, { start: Z('2027-03-02T11:00'), end: Z('2027-03-02T12:00') }), 200);
    t.eq([both.roomId, both.start], [src.id, '2027-03-02T11:00:00Z'], 'move with times');
  } },
  { id: 'failures', title: 'target-room rules refuse the move and change nothing', async run(t) {
    const src = await t.room({ capacity: 10 });
    const a = await t.book(src, '2027-03-03T09:00', '2027-03-03T10:00', { attendees: 6 });
    const hours = await t.room({ openingHours: { wed: [{ open: '10:00', close: '18:00' }] } });
    t.expect(await move(t, a, hours.id), 400, 'OUTSIDE_OPENING_HOURS');
    const closed = await t.room(); t.expect(await closure(t, closed, '2027-03-03T08:00', '2027-03-03T12:00'), 201);
    t.expect(await move(t, a, closed.id), 409, 'ROOM_CLOSED');
    const small = await t.room({ capacity: 4 });
    t.expect(await move(t, a, small.id), 400, 'CAPACITY_EXCEEDED');
    const busy = await t.room(); const x = await t.book(busy, '2027-03-03T09:30', '2027-03-03T10:30');
    t.eq(t.expect(await move(t, a, busy.id), 409, 'BOOKING_CONFLICT').conflictingBookingIds, [x.id], 'conflict');
    t.expect(await move(t, a, '00000000-0000-4000-8000-000000000000'), 404, 'NOT_FOUND');
    const g = await t.booking(a.id);
    t.eq([g.roomId, g.version], [src.id, 1], 'unchanged');
  } },
  { id: 'approval', title: 'status follows target approval setting', async run(t) {
    const plain = await t.room(); const appr = await t.room({ requiresApproval: true });
    const a = await t.book(plain, '2027-03-04T09:00', '2027-03-04T10:00');
    const p = t.expect(await move(t, a, appr.id), 200);
    t.eq(p.status, 'pending', 'pending in approval room');
    t.eq(t.expect(await move(t, p, plain.id), 200).status, 'confirmed', 'confirmed back');
  } },
  { id: 'series', title: 'moving an occurrence makes it an exception', async run(t) {
    const src = await t.room(); const dst = await t.room();
    const s = t.expect(await series(t, src, '2027-03-05T09:00', '2027-03-05T10:00', { frequency: 'daily', interval: 1, count: 3 }), 201);
    const m = t.expect(await move(t, s.occurrences[1], dst.id), 200);
    t.eq([m.seriesId, m.isException, m.roomId], [s.id, true, dst.id], 'exception');
    const g = t.expect(await t.get(`/api/series/${s.id}`), 200);
    t.eq(g.occurrences.map((o) => [o.roomId, o.isException]), [[src.id, false], [dst.id, true], [src.id, false]], 'rest unchanged');
  } },
  { id: 'quota-week', env: { ROOM_BOOKING_WEEKLY_QUOTA_MINUTES: '180' }, title: 'quota week is evaluated in the target room zone', async run(t) {
    const utc = await t.room(); const akl = await t.room({ timeZone: 'Pacific/Auckland' }); const org = `mq${t.uid()}@example.test`;
    await t.book(utc, '2027-03-02T09:00', '2027-03-02T12:00', { organizer: org });
    const b = await t.book(akl, '2027-03-07T12:00', '2027-03-07T13:00', { organizer: org });
    t.eq(t.expect(await move(t, b, utc.id), 409, 'QUOTA_EXCEEDED').week, '2027-W09', 'week in target zone');
  } },
  { id: 'ui', ui: true, title: 'edit form room select moves the booking', async run(t) {
    const src = await t.room({ name: `Src ${t.uid()}` }); const dst = await t.room({ name: `Dst ${t.uid()}` });
    const a = await t.book(src, '2027-03-19T09:00', '2027-03-19T10:00', { title: `Movable ${t.uid()}` });
    const p = t.page;
    await p.goto(`/rooms/${src.id}`);
    await p.getByRole('button', { name: `Edit ${a.title}` }).click();
    const f = await t.scope('Save changes');
    await (await t.select(f, 'Room')).selectOption({ label: dst.name });
    await p.getByRole('button', { name: 'Save changes' }).click();
    await t.until(async () => (await t.booking(a.id)).roomId === dst.id, 'moved via UI');
  } },
];
