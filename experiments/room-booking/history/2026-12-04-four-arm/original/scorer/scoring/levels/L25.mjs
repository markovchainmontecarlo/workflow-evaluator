import { Z } from '../lib.mjs';
import { series } from './L09.mjs';
import { join, entry } from './L12.mjs';
import { history } from './L14.mjs';
const retire = (t, room, effectiveFrom, replacementRoomId, headers) => t.post(`/api/rooms/${room.id}/retire`, { effectiveFrom: Z(effectiveFrom), ...(replacementRoomId ? { replacementRoomId } : {}) }, headers);
export const scenarios = [
  { id: 'no-replacement', title: 'retire cancels bookings ending after effectiveFrom', async run(t) {
    const room = await t.room({ capacity: 81 });
    t.eq(room.retiredFrom ?? null, null, 'not retired');
    const before = await t.book(room, '2027-03-04T09:00', '2027-03-04T10:00');
    const spans = await t.book(room, '2027-03-05T08:00', '2027-03-05T10:00');
    const after = await t.book(room, '2027-03-06T09:00', '2027-03-06T10:00');
    const r = t.expect(await retire(t, room, '2027-03-05T09:00'), 200);
    t.ok(r.room.retiredFrom && Date.parse(r.room.retiredFrom) === Date.parse('2027-03-05T09:00:00Z'), 'retiredFrom');
    t.eq([r.movedBookingIds, [...r.cancelledBookingIds].sort()], [[], [spans.id, after.id].sort()], 'result');
    t.eq([(await t.booking(before.id)).status, (await t.booking(after.id)).cancellationReason], ['confirmed', 'room_retired'], 'statuses');
    t.expect(await retire(t, room, '2027-03-07T09:00'), 409, 'ROOM_RETIRED');
    t.expect(await t.tryBook(room, '2027-03-10T09:00', '2027-03-09T09:00'), 409, 'ROOM_RETIRED', 'before INVALID_INTERVAL');
    t.expect(await t.tryBook(room, '2027-03-05T08:30', '2027-03-05T09:15'), 409, 'ROOM_RETIRED', 'ends after');
    await t.book(room, '2027-03-05T08:00', '2027-03-05T09:00');
    t.eq(t.expect(await t.get('/api/availability?start=2027-03-06T09:00:00Z&end=2027-03-06T10:00:00Z&minCapacity=81'), 200).length, 0, 'availability');
    t.eq(t.expect(await t.get('/api/availability?start=2027-03-04T11:00:00Z&end=2027-03-04T12:00:00Z&minCapacity=81'), 200).length, 1, 'available before');
    t.expect(await t.post(`/api/bookings/${after.id}/restore`, {}), 409, 'ROOM_RETIRED', 'restore');
  } },
  { id: 'replacement', title: 'bookings and waitlist move to the replacement when they fit', async run(t) {
    const old = await t.room({ capacity: 10 }); const repl = await t.room({ capacity: 6, timeZone: 'Europe/London' });
    const fits = await t.book(old, '2027-03-08T09:00', '2027-03-08T10:00', { attendees: 4 });
    const tooBig = await t.book(old, '2027-03-08T11:00', '2027-03-08T12:00', { attendees: 8 });
    const clash = await t.book(old, '2027-03-08T13:00', '2027-03-08T14:00');
    await t.book(repl, '2027-03-08T13:30', '2027-03-08T14:30');
    const s = t.expect(await series(t, old, '2027-03-09T09:00', '2027-03-09T10:00', { frequency: 'daily', interval: 1, count: 2 }), 201);
    const w1 = t.expect(await join(t, old, '2027-03-08T09:00', '2027-03-08T10:00'), 201);
    const w2 = t.expect(await join(t, old, '2027-03-08T13:00', '2027-03-08T14:00', { attendees: 8 }), 201);
    const r = t.expect(await retire(t, old, '2027-03-08T00:00', repl.id, { 'X-Actor': 'fm@example.test' }), 200);
    t.eq(r.movedBookingIds.slice().sort(), [fits.id, ...s.occurrences.map((o) => o.id)].sort(), 'moved');
    t.eq(r.cancelledBookingIds.slice().sort(), [tooBig.id, clash.id].sort(), 'cancelled');
    const m = await t.booking(fits.id);
    t.eq([m.roomId, m.status, m.timeZone], [repl.id, 'confirmed', 'Europe/London'], 'moved booking');
    t.eq((await t.booking(clash.id)).cancellationReason, 'room_retired', 'reason');
    const occ = await t.booking(s.occurrences[0].id);
    t.eq([occ.roomId, occ.isException, occ.seriesId], [repl.id, true, s.id], 'occurrence exception');
    const e1 = await entry(t, w1.id); const e2 = await entry(t, w2.id);
    t.eq([e1.roomId, e1.status, e2.status], [repl.id, 'waiting', 'cancelled'], 'waitlist');
    t.eq((await history(t, fits.id)).at(-1).changes.roomId, { from: old.id, to: repl.id }, 'audit move');
  } },
  { id: 'atomic', title: 'unknown replacement changes nothing', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-12T09:00', '2027-03-12T10:00');
    t.expect(await retire(t, room, '2027-03-10T00:00', '00000000-0000-4000-8000-000000000000'), 404, 'NOT_FOUND');
    t.eq([(await t.booking(a.id)).status, t.expect(await t.get(`/api/rooms/${room.id}`), 200).retiredFrom ?? null], ['confirmed', null], 'unchanged');
  } },
  { id: 'ui', ui: true, title: 'retire room UI', async run(t) {
    const room = await t.room({ name: `Retiring ${t.uid()}` }); const repl = await t.room({ name: `Successor ${t.uid()}` });
    const a = await t.book(room, '2027-03-25T09:00', '2027-03-25T10:00');
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByRole('button', { name: 'Retire room' }).first().waitFor();
    if (!(await p.getByLabel('Effective from', { exact: true }).count())) await p.getByRole('button', { name: 'Retire room' }).first().click();
    await p.getByLabel('Effective from', { exact: true }).fill('2027-03-20T00:00');
    await (await t.select(p, 'Replacement room')).selectOption({ label: repl.name });
    await p.getByRole('button', { name: 'Retire room' }).last().click();
    await t.until(async () => t.expect(await t.get(`/api/rooms/${room.id}`), 200).retiredFrom, 'retired via UI');
    t.eq((await t.booking(a.id)).roomId, repl.id, 'moved');
    await p.reload();
    await p.getByText('Retired').first().waitFor();
  } },
];
