import { Z } from '../lib.mjs';
import { series } from './L09.mjs';
export const join = (t, room, start, end, over = {}, headers) => t.post('/api/waitlist', { roomId: room.id, title: `Wait ${t.uid()}`, organizer: `w${t.uid()}@example.test`, start: Z(start), end: Z(end), ...over }, headers);
export const entry = async (t, id) => t.expect(await t.get(`/api/waitlist/${id}`), 200, undefined, `get entry ${id}`);
export const scenarios = [
  { id: 'join', title: 'join returns waiting entry with position; free slot refused; rules apply', async run(t) {
    const room = await t.room();
    await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const e1 = t.expect(await join(t, room, '2027-03-02T09:00', '2027-03-02T10:00'), 201);
    t.eq([e1.status, e1.position, e1.roomId, e1.start], ['waiting', 1, room.id, '2027-03-02T09:00:00Z'], 'entry 1');
    const e2 = t.expect(await join(t, room, '2027-03-02T09:30', '2027-03-02T10:00'), 201);
    t.eq(e2.position, 2, 'entry 2 position');
    t.expect(await join(t, room, '2027-03-02T11:00', '2027-03-02T12:00'), 409, 'SLOT_AVAILABLE');
    t.expect(await join(t, room, '2027-03-02T09:10', '2027-03-02T10:00'), 400, 'NOT_ON_GRID');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/waitlist`), 200).map((e) => [e.id, e.position]), [[e1.id, 1], [e2.id, 2]], 'list');
  } },
  { id: 'promote-cancel', title: 'cancel promotes in join order; overlapping later entry waits', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const e1 = t.expect(await join(t, room, '2027-03-02T09:00', '2027-03-02T10:00', { title: 'First in line', organizer: 'first@example.test' }), 201);
    const e2 = t.expect(await join(t, room, '2027-03-02T09:00', '2027-03-02T09:30'), 201);
    await t.cancel(a.id);
    const p1 = await entry(t, e1.id);
    t.eq(p1.status, 'promoted', 'e1 promoted');
    const b = await t.booking(p1.bookingId);
    t.eq([b.status, b.start, b.end, b.title, b.organizer, b.roomId], ['confirmed', '2027-03-02T09:00:00Z', '2027-03-02T10:00:00Z', 'First in line', 'first@example.test', room.id], 'promoted booking');
    t.eq((await entry(t, e2.id)).status, 'waiting', 'e2 waits');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/waitlist`), 200).map((e) => [e.id, e.position]), [[e2.id, 1]], 'remaining');
  } },
  { id: 'promote-many', title: 'several non-overlapping entries promoted by one cancel', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-03T09:00', '2027-03-03T11:00');
    const e1 = t.expect(await join(t, room, '2027-03-03T10:00', '2027-03-03T11:00'), 201);
    const e2 = t.expect(await join(t, room, '2027-03-03T09:00', '2027-03-03T10:00'), 201);
    const e3 = t.expect(await join(t, room, '2027-03-03T09:30', '2027-03-03T10:30'), 201);
    await t.cancel(a.id);
    t.eq([(await entry(t, e1.id)).status, (await entry(t, e2.id)).status, (await entry(t, e3.id)).status], ['promoted', 'promoted', 'waiting'], 'statuses');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings?status=confirmed`), 200).length, 2, 'two bookings');
  } },
  { id: 'promote-edit-series', title: 'edits and series cancels free time and promote', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-04T09:00', '2027-03-04T11:00');
    const e = t.expect(await join(t, room, '2027-03-04T10:00', '2027-03-04T11:00'), 201);
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, end: Z('2027-03-04T10:00') }), 200);
    t.eq((await entry(t, e.id)).status, 'promoted', 'promoted by shortening edit');
    const s = t.expect(await series(t, room, '2027-03-05T09:00', '2027-03-05T10:00', { frequency: 'daily', interval: 1, count: 3 }), 201);
    const es = t.expect(await join(t, room, '2027-03-06T09:00', '2027-03-06T10:00'), 201);
    t.expect(await t.post(`/api/series/${s.id}/cancel`, { scope: 'all' }), 200);
    t.eq((await entry(t, es.id)).status, 'promoted', 'promoted by series cancel');
  } },
  { id: 'expire-withdraw', title: 'expired and withdrawn entries are never promoted', async run(t) {
    const room = await t.room();
    const blocker = await t.book(room, '2027-03-02T10:00', '2027-03-02T11:00');
    const late = t.expect(await join(t, room, '2027-03-02T09:00', '2027-03-02T11:00'), 201);
    const w = t.expect(await join(t, room, '2027-03-02T10:00', '2027-03-02T11:00'), 201);
    const wd = t.expect(await t.del(`/api/waitlist/${w.id}`), 200);
    t.eq(wd.status, 'withdrawn', 'withdrawn');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T09:00:00Z' });
    t.eq((await entry(t, late.id)).status, 'expired', 'expired on read');
    await t.cancel(blocker.id);
    t.eq([(await entry(t, late.id)).status, (await entry(t, w.id)).status], ['expired', 'withdrawn'], 'not promoted');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings?status=confirmed`), 200).length, 0, 'no bookings');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/waitlist`), 200).length, 0, 'no waiting entries');
  } },
  { id: 'ui', ui: true, title: 'join waitlist from conflict alert', async run(t) {
    const room = await t.room();
    await t.book(room, '2027-03-15T09:00', '2027-03-15T10:00');
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    const f = await t.scope('Book room');
    const title = `Queue ${t.uid()}`;
    await f.getByLabel('Title', { exact: true }).fill(title);
    await f.getByLabel('Organizer', { exact: true }).fill('queue@example.test');
    await f.getByLabel('Start', { exact: true }).fill('2027-03-15T09:00');
    await f.getByLabel('End', { exact: true }).fill('2027-03-15T10:00');
    await p.getByRole('button', { name: 'Book room' }).click();
    await p.getByRole('button', { name: 'Join waitlist' }).click();
    await t.until(async () => t.expect(await t.get(`/api/rooms/${room.id}/waitlist`), 200).some((e) => e.title === title), 'entry created');
    await p.getByRole('heading', { name: 'Waitlist' }).waitFor();
    await p.getByText(title).first().waitFor();
  } },
];
