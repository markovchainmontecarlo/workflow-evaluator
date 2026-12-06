import { series } from './L09.mjs';
const mk = async (t, room, count = 5, start = '2027-03-02T09:00') =>
  t.expect(await series(t, room, start, start.replace(/T(\d\d)/, (m, h) => `T${String(Number(h) + 1).padStart(2, '0')}`), { frequency: 'daily', interval: 1, count }), 201);
export const scenarios = [
  { id: 'cancel-all', title: 'cancel all future occurrences', async run(t) {
    const room = await t.room();
    const s = await mk(t, room, 4, '2027-03-01T08:00');
    const r = t.expect(await t.post(`/api/series/${s.id}/cancel`, { scope: 'all' }), 200);
    t.eq(r.cancelledBookingIds, s.occurrences.slice(1).map((o) => o.id), 'started first occurrence untouched');
    const g = t.expect(await t.get(`/api/series/${s.id}`), 200);
    t.eq(g.occurrences.map((o) => o.status), ['confirmed', 'cancelled', 'cancelled', 'cancelled'], 'statuses');
  } },
  { id: 'cancel-following', title: 'cancel this and following', async run(t) {
    const room = await t.room();
    const s = await mk(t, room, 5);
    await t.cancel(s.occurrences[3].id);
    const r = t.expect(await t.post(`/api/series/${s.id}/cancel`, { scope: 'following', fromBookingId: s.occurrences[2].id }), 200);
    t.eq(r.cancelledBookingIds, [s.occurrences[2].id, s.occurrences[4].id], 'following');
    const g = t.expect(await t.get(`/api/series/${s.id}`), 200);
    t.eq(g.occurrences.map((o) => o.status), ['confirmed', 'confirmed', 'cancelled', 'cancelled', 'cancelled'], 'statuses');
    const other = await mk(t, room, 1, '2027-03-20T09:00');
    t.expect(await t.post(`/api/series/${s.id}/cancel`, { scope: 'following', fromBookingId: other.occurrences[0].id }), 400, 'VALIDATION_FAILED');
    t.expect(await t.post(`/api/series/${s.id}/cancel`, { scope: 'some' }), 400, 'VALIDATION_FAILED');
    t.expect(await t.post('/api/series/00000000-0000-4000-8000-000000000000/cancel', { scope: 'all' }), 404, 'NOT_FOUND');
  } },
  { id: 'single', title: 'cancelling one occurrence leaves the rest', async run(t) {
    const room = await t.room();
    const s = await mk(t, room, 3);
    await t.cancel(s.occurrences[1].id);
    const g = t.expect(await t.get(`/api/series/${s.id}`), 200);
    t.eq(g.occurrences.map((o) => o.status), ['confirmed', 'cancelled', 'confirmed'], 'one cancelled');
  } },
  { id: 'exception-rename', title: 'edited occurrence becomes exception; rename skips it', async run(t) {
    const room = await t.room();
    const s = await mk(t, room, 4);
    t.ok(s.occurrences.every((o) => o.isException === false), 'not exceptions');
    const e = t.expect(await t.patch(`/api/bookings/${s.occurrences[1].id}`, { version: 1, start: '2027-03-03T11:00:00Z', end: '2027-03-03T12:00:00Z' }), 200);
    t.eq([e.seriesId, e.isException], [s.id, true], 'exception');
    await t.cancel(s.occurrences[3].id);
    const r = t.expect(await t.patch(`/api/series/${s.id}`, { title: 'Renamed series' }), 200);
    const by = Object.fromEntries(r.occurrences.map((o) => [o.id, o]));
    t.eq([0, 1, 2, 3].map((i) => by[s.occurrences[i].id].title), ['Renamed series', e.title, 'Renamed series', s.occurrences[3].title], 'titles');
    t.eq([0, 2].map((i) => by[s.occurrences[i].id].version), [2, 2], 'versions incremented');
    t.eq((await t.book(room, '2027-03-09T09:00', '2027-03-09T10:00')).isException, false, 'single booking isException false');
  } },
  { id: 'ui', ui: true, title: 'occurrence buttons cancel series and following', async run(t) {
    const room = await t.room();
    const s = await mk(t, room, 3, '2027-03-11T09:00');
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByRole('button', { name: 'Cancel this and following', exact: true }).first().waitFor();
    await p.getByRole('button', { name: 'Cancel this and following', exact: true }).nth(1).click();
    await t.until(async () => JSON.stringify(t.expect(await t.get(`/api/series/${s.id}`), 200).occurrences.map((o) => o.status)) === '["confirmed","cancelled","cancelled"]', 'following via UI');
    await p.getByRole('button', { name: 'Cancel series', exact: true }).first().click();
    await t.until(async () => t.expect(await t.get(`/api/series/${s.id}`), 200).occurrences.every((o) => o.status === 'cancelled'), 'series via UI');
  } },
];
