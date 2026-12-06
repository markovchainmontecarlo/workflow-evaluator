import { parseIcs } from '../lib.mjs';
import { series } from './L09.mjs';
import { closure } from './L11.mjs';
import { history } from './L14.mjs';
import { holiday } from './L22.mjs';
const restore = (t, id, headers) => t.post(`/api/bookings/${id}/restore`, {}, headers);
export const scenarios = [
  { id: 'restore', title: 'restore returns booking to confirmed with event', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const c = await t.cancel(a.id);
    const r = t.expect(await restore(t, a.id, { 'X-Actor': 'undo@example.test' }), 200);
    t.eq([r.status, r.version, r.cancellationReason ?? null], ['confirmed', c.version + 1, null], 'restored');
    t.eq([(await history(t, a.id)).at(-1).type, (await history(t, a.id)).at(-1).actor], ['restored', 'undo@example.test'], 'event');
    t.expect(await restore(t, a.id), 409, 'NOT_RESTORABLE', 'confirmed');
    const appr = await t.room({ requiresApproval: true });
    const p = await t.book(appr, '2027-03-02T09:00', '2027-03-02T10:00');
    await t.cancel(p.id);
    t.eq(t.expect(await restore(t, p.id), 200).status, 'pending', 'pending in approval room');
    const rej = await t.book(appr, '2027-03-03T09:00', '2027-03-03T10:00');
    t.expect(await t.post(`/api/bookings/${rej.id}/reject`, { reason: 'no' }), 200);
    t.expect(await restore(t, rej.id), 409, 'NOT_RESTORABLE', 'rejected');
    t.expect(await restore(t, '00000000-0000-4000-8000-000000000000'), 404, 'NOT_FOUND');
  } },
  { id: 'rules', title: 'restore checks current rules', async run(t) {
    const room = await t.room({ capacity: 6 });
    const a = await t.book(room, '2027-03-04T09:00', '2027-03-04T10:00', { attendees: 5 });
    await t.cancel(a.id);
    const x = await t.book(room, '2027-03-04T09:30', '2027-03-04T10:30');
    t.eq(t.expect(await restore(t, a.id), 409, 'BOOKING_CONFLICT').conflictingBookingIds, [x.id], 'conflict');
    await t.cancel(x.id);
    t.expect(await t.patch(`/api/rooms/${room.id}`, { capacity: 4 }), 200);
    t.expect(await restore(t, a.id), 400, 'CAPACITY_EXCEEDED');
    t.expect(await t.patch(`/api/rooms/${room.id}`, { capacity: 6 }), 200);
    const c = t.expect(await closure(t, room, '2027-03-04T08:00', '2027-03-04T09:30'), 201);
    t.expect(await restore(t, a.id), 409, 'ROOM_CLOSED');
    t.expect(await t.del(`/api/closures/${c.id}`), 204);
    t.expect(await holiday(t, '2027-03-04'), 201);
    t.expect(await restore(t, a.id), 409, 'HOLIDAY');
    const b = await t.book(room, '2027-03-05T09:00', '2027-03-05T10:00'); await t.cancel(b.id);
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-05T09:15:00Z' });
    t.expect(await restore(t, b.id), 400, 'IN_PAST');
  } },
  { id: 'closure-cause', title: 'booking cancelled by a closure restores after the closure is removed', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-06T09:00', '2027-03-06T10:00');
    const c = t.expect(await closure(t, room, '2027-03-06T08:00', '2027-03-06T12:00', { force: true }), 201);
    t.expect(await restore(t, a.id), 409, 'ROOM_CLOSED');
    t.expect(await t.del(`/api/closures/${c.id}`), 204);
    t.eq(t.expect(await restore(t, a.id), 200).status, 'confirmed', 'restored');
  } },
  { id: 'quota', env: { ROOM_BOOKING_WEEKLY_QUOTA_MINUTES: '60' }, title: 'restore respects quota', async run(t) {
    const room = await t.room(); const org = `rq${t.uid()}@example.test`;
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00', { organizer: org });
    await t.cancel(a.id);
    await t.book(room, '2027-03-03T09:00', '2027-03-03T10:00', { organizer: org });
    t.expect(await restore(t, a.id), 409, 'QUOTA_EXCEEDED');
  } },
  { id: 'series', title: 'restored occurrence keeps series and leaves the EXDATE list', async run(t) {
    const room = await t.room();
    const s = t.expect(await series(t, room, '2027-03-08T09:00', '2027-03-08T10:00', { frequency: 'daily', interval: 1, count: 3 }), 201);
    await t.cancel(s.occurrences[1].id);
    const r = t.expect(await restore(t, s.occurrences[1].id), 200);
    t.eq([r.seriesId, r.isException, r.status], [s.id, false, 'confirmed'], 'occurrence');
    const ics = parseIcs((await t.get(`/api/rooms/${room.id}/calendar.ics`)).text);
    const master = ics.events.find((e) => ics.prop(e, 'UID')[0]?.value === `${s.id}@room-booking` && !ics.prop(e, 'RECURRENCE-ID').length);
    t.eq(ics.prop(master, 'EXDATE').length, 0, 'no EXDATE');
  } },
  { id: 'ui', ui: true, title: 'restore button', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-23T09:00', '2027-03-23T10:00', { title: `Undo ${t.uid()}` });
    await t.cancel(a.id);
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByRole('button', { name: `Restore ${a.title}` }).click();
    await t.until(async () => (await t.booking(a.id)).status === 'confirmed', 'restored via UI');
  } },
];
