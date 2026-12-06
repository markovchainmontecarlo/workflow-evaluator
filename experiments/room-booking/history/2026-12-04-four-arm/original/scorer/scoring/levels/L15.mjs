import { join, entry } from './L12.mjs';
import { history } from './L14.mjs';
const checkIn = (t, id) => t.post(`/api/bookings/${id}/check-in`, {});
const release = (t) => t.post('/api/jobs/release-no-shows', {});
export const scenarios = [
  { id: 'window', title: 'check-in window is start-10m to start+15m inclusive', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const b = await t.book(room, '2027-03-02T10:00', '2027-03-02T11:00');
    const other = await t.room();
    const c = await t.book(other, '2027-03-02T09:00', '2027-03-02T10:00'); await t.cancel(c.id);
    t.eq(a.checkedInAt ?? null, null, 'not checked in');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T08:49:00Z' });
    t.expect(await checkIn(t, a.id), 409, 'CHECK_IN_WINDOW_CLOSED', 'too early');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T08:50:00Z' });
    t.expect(await checkIn(t, c.id), 409, 'BOOKING_NOT_CONFIRMED', 'cancelled inside its window');
    const ok = t.expect(await checkIn(t, a.id), 200);
    t.sameInstant(ok.checkedInAt, '2027-03-02T08:50:00Z', 'checkedInAt');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T10:15:00Z' });
    t.expect(await checkIn(t, b.id), 200, undefined, 'at +15');
  } },
  { id: 'late', title: 'check-in after +15 minutes is refused', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T09:16:00Z' });
    t.expect(await checkIn(t, a.id), 409, 'CHECK_IN_WINDOW_CLOSED');
  } },
  { id: 'release', title: 'release job marks no-shows released and frees the remainder', async run(t) {
    const r1 = await t.room({ capacity: 61 }); const r2 = await t.room(); const r3 = await t.room();
    const a = await t.book(r1, '2027-03-02T09:00', '2027-03-02T11:00');
    const b = await t.book(r2, '2027-03-02T09:00', '2027-03-02T10:00');
    const c = await t.book(r3, '2027-03-02T08:00', '2027-03-02T09:15');
    const d = await t.book(r3, '2027-03-02T09:15', '2027-03-02T09:45');
    const e = t.expect(await join(t, r1, '2027-03-02T10:00', '2027-03-02T11:00'), 201);
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T09:05:00Z' });
    t.expect(await checkIn(t, b.id), 200);
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T09:15:00Z' });
    const r = t.expect(await release(t), 200);
    const mine = [a.id, b.id, c.id, d.id];
    t.eq(r.releasedBookingIds.filter((id) => mine.includes(id)), [a.id], 'released ids (this scenario)');
    t.ok([...r.releasedBookingIds].sort().join() === r.releasedBookingIds.join(), 'sorted');
    const ra = await t.booking(a.id);
    t.eq(ra.status, 'released', 'status');
    t.sameInstant(ra.releasedAt, '2027-03-02T09:15:00Z', 'releasedAt');
    t.eq([(await t.booking(b.id)).status, (await t.booking(c.id)).status, (await t.booking(d.id)).status], ['confirmed', 'confirmed', 'confirmed'], 'others untouched');
    t.eq(t.expect(await release(t), 200).releasedBookingIds.filter((id) => mine.includes(id)), [], 'second run');
    const p = await entry(t, e.id);
    t.eq(p.status, 'promoted', 'waitlist promoted into released time');
    await t.book(r1, '2027-03-02T09:15', '2027-03-02T10:00');
    t.expect(await t.tryBook(r1, '2027-03-02T09:15', '2027-03-02T10:30'), 409, 'BOOKING_CONFLICT', 'promoted booking blocks');
    const h = await history(t, a.id);
    t.eq([h.at(-1).type, h.at(-1).actor], ['released', 'system'], 'released event');
  } },
  { id: 'released-block', title: 'released booking still blocks [start, releasedAt)', async run(t) {
    const room = await t.room({ capacity: 62 });
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T12:00');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T09:30:00Z' });
    t.ok(t.expect(await release(t), 200).releasedBookingIds.includes(a.id), 'released at 09:30');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T09:30:00Z' });
    const avail = t.expect(await t.get('/api/availability?start=2027-03-02T09:30:00Z&end=2027-03-02T12:00:00Z&minCapacity=62'), 200).map((x) => x.id);
    t.eq(avail, [room.id], 'remainder available');
    const overlap = t.expect(await t.get('/api/availability?start=2027-03-02T09:15:00Z&end=2027-03-02T10:00:00Z&minCapacity=62'), 200).map((x) => x.id);
    t.eq(overlap, [], 'released part blocks');
  } },
  { id: 'ui', ui: true, title: 'check in button and released text', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00', { title: `Ghost ${t.uid()}` });
    const b = await t.book(room, '2027-03-02T10:00', '2027-03-02T11:00', { title: `Here ${t.uid()}` });
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T09:55:00Z' });
    t.ok(t.expect(await release(t), 200).releasedBookingIds.includes(a.id), 'release');
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByText(/\bReleased\b/).first().waitFor();
    await p.getByRole('button', { name: `Check in ${b.title}` }).click();
    await t.until(async () => (await t.booking(b.id)).checkedInAt, 'checked in via UI');
  } },
];
