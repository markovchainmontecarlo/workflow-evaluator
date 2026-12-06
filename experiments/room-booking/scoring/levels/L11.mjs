import { Z } from '../lib.mjs';
import { series } from './L09.mjs';
export const closure = (t, room, start, end, over = {}) => t.post(`/api/rooms/${room.id}/closures`, { start: Z(start), end: Z(end), reason: 'Maintenance', ...over });
export const scenarios = [
  { id: 'crud', title: 'create, list, delete closures', async run(t) {
    const room = await t.room();
    const b = t.expect(await closure(t, room, '2027-03-05T09:00', '2027-03-05T12:00', { reason: 'Painting' }), 201);
    t.eq([b.roomId, b.start, b.end, b.reason], [room.id, '2027-03-05T09:00:00Z', '2027-03-05T12:00:00Z', 'Painting'], 'fields');
    const a = t.expect(await closure(t, room, '2027-03-04T09:00', '2027-03-04T10:00'), 201);
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/closures`), 200).map((c) => c.id), [a.id, b.id], 'sorted');
    t.expect(await closure(t, room, '2027-03-06T10:00', '2027-03-06T09:00'), 400, 'INVALID_INTERVAL');
    t.expect(await closure(t, room, '2027-03-06T09:00', '2027-03-06T10:00', { reason: '' }), 400, 'VALIDATION_FAILED');
    t.expect(await t.del(`/api/closures/${a.id}`), 204);
    t.expect(await t.del(`/api/closures/${a.id}`), 404, 'NOT_FOUND');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/closures`), 200).map((c) => c.id), [b.id], 'deleted');
  } },
  { id: 'refuse', title: 'bookings and edits overlapping closures are ROOM_CLOSED in rule order', async run(t) {
    const room = await t.room({ openingHours: { thu: [{ open: '08:00', close: '18:00' }], fri: [{ open: '08:00', close: '18:00' }] } });
    const c = t.expect(await closure(t, room, '2027-03-04T09:00', '2027-03-04T12:00'), 201);
    const r = t.expect(await t.tryBook(room, '2027-03-04T10:00', '2027-03-04T11:00'), 409, 'ROOM_CLOSED');
    t.eq(r.closureIds, [c.id], 'closureIds');
    t.expect(await t.tryBook(room, '2027-03-04T07:00', '2027-03-04T10:00'), 400, 'OUTSIDE_OPENING_HOURS', 'hours first');
    const ok = await t.book(room, '2027-03-04T12:00', '2027-03-04T13:00');
    t.expect(await t.patch(`/api/bookings/${ok.id}`, { version: 1, start: Z('2027-03-04T11:30') }), 409, 'ROOM_CLOSED', 'edit');
    await t.book(room, '2027-03-04T14:00', '2027-03-04T15:00');
    t.expect(await closure(t, room, '2027-03-04T15:00', '2027-03-04T16:00'), 201);
    t.expect(await t.tryBook(room, '2027-03-04T14:30', '2027-03-04T15:30'), 409, 'ROOM_CLOSED', 'closed before conflict');
    const del = t.expect(await t.get(`/api/rooms/${room.id}/closures`), 200)[0];
    t.expect(await t.del(`/api/closures/${del.id}`), 204);
    await t.book(room, '2027-03-04T10:00', '2027-03-04T11:00');
  } },
  { id: 'series', title: 'series over a closure is SERIES_CONFLICT with closureIds', async run(t) {
    const room = await t.room();
    const c = t.expect(await closure(t, room, '2027-03-03T00:00', '2027-03-04T00:00'), 201);
    const r = t.expect(await series(t, room, '2027-03-02T09:00', '2027-03-02T10:00', { frequency: 'daily', interval: 1, count: 3 }), 409, 'SERIES_CONFLICT');
    t.eq(r.conflicts.map((x) => [new Date(x.occurrenceStart).toISOString(), x.closureIds, x.conflictingBookingIds]), [['2027-03-03T09:00:00.000Z', [c.id], []]], 'conflict entry');
  } },
  { id: 'closing-over', title: 'CLOSURE_CONFLICT without force; force cancels atomically', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-08T09:00', '2027-03-08T10:00');
    const b = await t.book(room, '2027-03-08T11:00', '2027-03-08T12:00');
    const gone = await t.book(room, '2027-03-08T10:00', '2027-03-08T11:00'); await t.cancel(gone.id);
    const keep = await t.book(room, '2027-03-08T13:00', '2027-03-08T14:00');
    t.eq(a.cancellationReason ?? null, null, 'confirmed has null reason');
    const r = t.expect(await closure(t, room, '2027-03-08T08:00', '2027-03-08T12:30'), 409, 'CLOSURE_CONFLICT');
    t.eq(r.affectedBookingIds, [a.id, b.id].sort(), 'affected');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/closures`), 200).length, 0, 'nothing created');
    t.expect(await closure(t, room, '2027-03-08T08:00', '2027-03-08T12:30', { force: true }), 201);
    for (const id of [a.id, b.id]) { const x = await t.booking(id); t.eq([x.status, x.cancellationReason], ['cancelled', 'room_closed'], 'forced'); }
    t.eq((await t.booking(gone.id)).cancellationReason, 'user', 'user cancel reason');
    t.eq((await t.booking(keep.id)).status, 'confirmed', 'outside untouched');
  } },
  { id: 'availability', title: 'availability excludes closed rooms', async run(t) {
    const room = await t.room({ capacity: 91 });
    t.expect(await closure(t, room, '2027-03-09T09:00', '2027-03-09T10:00'), 201);
    const ids = async (q) => t.expect(await t.get(`/api/availability?${q}&minCapacity=91`), 200).map((x) => x.id);
    t.eq(await ids('start=2027-03-09T09:30:00Z&end=2027-03-09T11:00:00Z'), [], 'closed');
    t.eq(await ids('start=2027-03-09T10:00:00Z&end=2027-03-09T11:00:00Z'), [room.id], 'open after');
  } },
  { id: 'ui', ui: true, title: 'close room UI warns and closes anyway', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-12T10:00', '2027-03-12T11:00');
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByRole('heading', { name: 'Closures' }).waitFor();
    await p.getByLabel('Closure start', { exact: true }).fill('2027-03-12T09:00');
    await p.getByLabel('Closure end', { exact: true }).fill('2027-03-12T12:00');
    await p.getByLabel('Reason', { exact: true }).fill('Carpet');
    await p.getByRole('button', { name: 'Close room' }).click();
    await p.getByRole('alert').filter({ hasText: 'bookings would be cancelled' }).first().waitFor();
    await p.getByRole('button', { name: 'Close anyway' }).click();
    await t.until(async () => (await t.booking(a.id)).status === 'cancelled', 'booking cancelled by forced closure');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/closures`), 200).map((c) => [c.start, c.end, c.reason]), [['2027-03-12T09:00:00Z', '2027-03-12T12:00:00Z', 'Carpet']], 'closure saved');
  } },
];
