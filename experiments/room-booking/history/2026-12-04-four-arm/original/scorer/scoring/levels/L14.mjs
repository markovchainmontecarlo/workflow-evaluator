import { NOW, Z } from '../lib.mjs';
import { series } from './L09.mjs';
import { closure } from './L11.mjs';
import { join, entry } from './L12.mjs';
export const history = async (t, id) => t.expect(await t.get(`/api/bookings/${id}/history`), 200, undefined, `history ${id}`);
const A = (who) => ({ 'X-Actor': who });
export const scenarios = [
  { id: 'lifecycle', title: 'created, updated and cancelled events with actors and changes', async run(t) {
    const room = await t.room();
    const b = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00', { title: 'Audit me' }, A('ann@example.test'));
    t.expect(await t.patch(`/api/bookings/${b.id}`, { version: 1, title: 'Audited' }, A('bob@example.test')), 200);
    t.expect(await t.patch(`/api/bookings/${b.id}`, { version: 1, title: 'Stale' }, A('eve@example.test')), 409, 'VERSION_CONFLICT');
    await t.cancel(b.id);
    const h = await history(t, b.id);
    t.eq(h.map((e) => [e.type, e.actor]), [['created', 'ann@example.test'], ['updated', 'bob@example.test'], ['cancelled', 'anonymous']], 'events');
    t.eq(h[0].changes.title, { from: null, to: 'Audit me' }, 'created changes');
    t.eq(h[1].changes.title, { from: 'Audit me', to: 'Audited' }, 'updated title change');
    t.ok(Object.values(h[1].changes).every((c) => JSON.stringify(c.from) !== JSON.stringify(c.to)) && !('start' in h[1].changes) && !('end' in h[1].changes) && !('organizer' in h[1].changes), `updated changes list only changed fields: ${JSON.stringify(h[1].changes)}`);
    t.eq(h[2].reason, 'user', 'cancel reason');
    t.ok(h.every((e) => e.bookingId === b.id && new Date(e.at).getTime() === new Date(NOW).getTime() && e.id), 'ids and clock');
  } },
  { id: 'system-reasons', title: 'series and closure cancellations carry reasons', async run(t) {
    const room = await t.room();
    const s = t.expect(await series(t, room, '2027-03-03T09:00', '2027-03-03T10:00', { frequency: 'daily', interval: 1, count: 2 }), 201);
    t.expect(await t.post(`/api/series/${s.id}/cancel`, { scope: 'all' }, A('sam@example.test')), 200);
    const hs = await history(t, s.occurrences[1].id);
    t.eq(hs.map((e) => [e.type, e.actor, e.reason ?? null]), [['created', 'anonymous', null], ['cancelled', 'sam@example.test', 'series']], 'series cancel');
    const c = await t.book(room, '2027-03-08T09:00', '2027-03-08T10:00');
    t.expect(await closure(t, room, '2027-03-08T08:00', '2027-03-08T12:00', { force: true }), 201);
    t.eq((await history(t, c.id)).map((e) => [e.type, e.reason ?? null]), [['created', null], ['cancelled', 'room_closed']], 'closure cancel');
  } },
  { id: 'promoted', title: 'promoted booking starts with promoted event attributed to the freeing actor', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-04T09:00', '2027-03-04T10:00');
    const e = t.expect(await join(t, room, '2027-03-04T09:00', '2027-03-04T10:00', {}, A('wendy@example.test')), 201);
    await t.cancel(a.id, A('carl@example.test'));
    const p = await entry(t, e.id);
    const h = await history(t, p.bookingId);
    t.eq([h[0].type, h[0].actor, h[0].waitlistEntryId], ['promoted', 'carl@example.test', e.id], 'promoted event');
    t.eq(h[0].changes.start?.to && new Date(h[0].changes.start.to).toISOString(), '2027-03-04T09:00:00.000Z', 'promoted changes');
    t.eq(h.length, 1, 'only one event');
  } },
  { id: 'failures', title: 'failed requests record nothing', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-05T09:00', '2027-03-05T10:00');
    await t.book(room, '2027-03-05T11:00', '2027-03-05T12:00');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, end: Z('2027-03-05T11:30') }), 409, 'BOOKING_CONFLICT');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, title: 'x' }, { Origin: 'https://evil.example' }), 403);
    t.eq((await history(t, a.id)).map((e) => e.type), ['created'], 'only created');
    t.expect(await t.get('/api/bookings/00000000-0000-4000-8000-000000000000/history'), 404, 'NOT_FOUND');
  } },
  { id: 'ui', ui: true, title: 'history button lists event types and actors', async run(t) {
    const room = await t.room();
    const b = await t.book(room, '2027-03-16T09:00', '2027-03-16T10:00', { title: `Hist ${t.uid()}` }, A('hist@example.test'));
    t.expect(await t.patch(`/api/bookings/${b.id}`, { version: 1, end: Z('2027-03-16T10:30') }, A('editor@example.test')), 200);
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByRole('button', { name: `History ${b.title}` }).click();
    for (const s of ['created', 'updated', 'hist@example.test', 'editor@example.test']) await p.getByText(s).first().waitFor();
  } },
];
