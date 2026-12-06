import { series } from './L09.mjs';
import { join, entry } from './L12.mjs';
import { history } from './L14.mjs';
export const scenarios = [
  { id: 'pending', title: 'approval rooms create pending bookings that block time', async run(t) {
    t.eq((await t.room()).requiresApproval, false, 'default false');
    const room = await t.room({ requiresApproval: true, capacity: 71 });
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    t.eq(a.status, 'pending', 'pending');
    const c = t.expect(await t.tryBook(room, '2027-03-02T09:30', '2027-03-02T10:30'), 409, 'BOOKING_CONFLICT');
    t.eq(c.conflictingBookingIds, [a.id], 'pending blocks');
    t.eq(t.expect(await t.get('/api/availability?start=2027-03-02T09:00:00Z&end=2027-03-02T10:00:00Z&minCapacity=71'), 200).length, 0, 'availability');
    const s = t.expect(await series(t, room, '2027-03-03T09:00', '2027-03-03T10:00', { frequency: 'daily', interval: 1, count: 2 }), 201);
    t.ok(s.occurrences.every((o) => o.status === 'pending'), 'series pending');
    const plain = await t.room();
    t.eq(t.expect(await t.patch(`/api/rooms/${plain.id}`, { requiresApproval: true }), 200).requiresApproval, true, 'patch');
    t.eq((await t.book(plain, '2027-03-02T09:00', '2027-03-02T10:00')).status, 'pending', 'after patch');
  } },
  { id: 'quota', env: { ROOM_BOOKING_WEEKLY_QUOTA_MINUTES: '60' }, title: 'pending bookings count toward quota', async run(t) {
    const room = await t.room({ requiresApproval: true }); const org = `pq${t.uid()}@example.test`;
    await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00', { organizer: org });
    t.expect(await t.tryBook(room, '2027-03-02T11:00', '2027-03-02T11:15', { organizer: org }), 409, 'QUOTA_EXCEEDED');
  } },
  { id: 'decide', title: 'approve, reject, not-pending and check-in rules', async run(t) {
    const room = await t.room({ requiresApproval: true });
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const b = await t.book(room, '2027-03-02T11:00', '2027-03-02T12:00');
    const e = t.expect(await join(t, room, '2027-03-02T11:00', '2027-03-02T12:00'), 201);
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T08:55:00Z' });
    t.expect(await t.post(`/api/bookings/${a.id}/check-in`, {}), 409, 'BOOKING_NOT_CONFIRMED');
    t.eq(t.expect(await t.post(`/api/bookings/${a.id}/approve`, {}, { 'X-Actor': 'boss@example.test' }), 200).status, 'confirmed', 'approved');
    t.expect(await t.post(`/api/bookings/${a.id}/approve`, {}), 409, 'BOOKING_NOT_PENDING');
    t.expect(await t.post(`/api/bookings/${a.id}/reject`, { reason: 'no' }), 409, 'BOOKING_NOT_PENDING');
    t.eq(t.expect(await t.post(`/api/bookings/${b.id}/reject`, { reason: 'Room reserved for board' }), 200).status, 'rejected', 'rejected');
    const p = await entry(t, e.id);
    t.eq([p.status, (await t.booking(p.bookingId)).status], ['promoted', 'pending'], 'promotion after reject is pending');
    t.eq((await history(t, a.id)).map((x) => [x.type, x.actor]).at(-1), ['approved', 'boss@example.test'], 'approved event');
    t.eq((await history(t, b.id)).at(-1).type, 'rejected', 'rejected event');
    t.expect(await t.post(`/api/bookings/${a.id}/check-in`, {}), 200, undefined, 'confirmed can check in');
  } },
  { id: 'expire', title: 'expire job: 24h old or started pending bookings', async run(t) {
    const room = await t.room({ requiresApproval: true });
    const p1 = await t.book(room, '2027-03-05T09:00', '2027-03-05T10:00');
    const e = t.expect(await join(t, room, '2027-03-05T09:00', '2027-03-05T10:00'), 201);
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-01T12:00:00Z' });
    const p2 = await t.book(room, '2027-03-05T11:00', '2027-03-05T12:00');
    const p3 = await t.book(room, '2027-03-01T12:00', '2027-03-01T13:00');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T08:00:00Z' });
    const r = t.expect(await t.post('/api/jobs/expire-pending', {}), 200);
    const mine = [p1.id, p2.id, p3.id];
    t.eq(r.expiredBookingIds.filter((id) => mine.includes(id)), [p1.id, p3.id].sort(), 'expired ids (this scenario)');
    t.ok([...r.expiredBookingIds].sort().join() === r.expiredBookingIds.join(), 'sorted');
    t.eq([(await t.booking(p1.id)).status, (await t.booking(p2.id)).status, (await t.booking(p3.id)).status], ['expired', 'pending', 'expired'], 'statuses');
    t.eq((await entry(t, e.id)).status, 'promoted', 'promotion after expiry');
    t.eq((await history(t, p1.id)).at(-1).type === 'expired' && (await history(t, p1.id)).at(-1).actor, 'system', 'expired event');
    t.eq(t.expect(await t.post('/api/jobs/expire-pending', {}), 200).expiredBookingIds.filter((id) => mine.includes(id)), [], 'second run');
  } },
  { id: 'ui', ui: true, title: 'pending text and approve button', async run(t) {
    const room = await t.room({ requiresApproval: true });
    const a = await t.book(room, '2027-03-18T09:00', '2027-03-18T10:00', { title: `Board ${t.uid()}` });
    const b = await t.book(room, '2027-03-18T10:00', '2027-03-18T11:00', { title: `Lunch ${t.uid()}` });
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByText('Pending approval').first().waitFor();
    await p.getByRole('button', { name: `Approve ${a.title}` }).click();
    await t.until(async () => (await t.booking(a.id)).status === 'confirmed', 'approved via UI');
    await p.getByRole('button', { name: `Reject ${b.title}` }).waitFor();
  } },
];
