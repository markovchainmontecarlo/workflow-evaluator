import { Z, burst } from '../lib.mjs';
import { closure } from './L11.mjs';
import { join, entry } from './L12.mjs';
const blocking = (b) => b.status === 'confirmed' || b.status === 'pending' || b.status === 'released';
const endOf = (b) => (b.status === 'released' ? b.releasedAt : b.end);
async function assertNoOverlap(t, room) {
  const list = t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).filter(blocking).sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  for (let i = 1; i < list.length; i++)
    t.ok(Date.parse(list[i].start) >= Date.parse(endOf(list[i - 1])), `overlap in ${room.id}: ${list[i - 1].id} ${list[i - 1].start}-${endOf(list[i - 1])} and ${list[i].id} ${list[i].start}`);
  return list;
}
export const scenarios = [
  { id: 'mixed', title: 'concurrent create/edit/move/restore/import/series never overlap', async run(t) {
    const target = await t.room(); const other = await t.room();
    const toMove = []; for (let i = 0; i < 6; i++) toMove.push(await t.book(other, `2027-03-03T0${i + 1}:00`, `2027-03-03T0${i + 1}:30`));
    const toEdit = []; for (let i = 0; i < 6; i++) toEdit.push(await t.book(target, `2027-03-04T0${i + 1}:00`, `2027-03-04T0${i + 1}:30`));
    const toRestore = []; for (let i = 0; i < 4; i++) { const b = await t.book(target, `2027-03-03T12:${['00', '15', '30', '45'][i]}`, `2027-03-03T13:${['00', '15', '30', '45'][i]}`); toRestore.push(await t.cancel(b.id)); }
    const ops = [
      ...Array.from({ length: 6 }, (_, i) => () => t.tryBook(target, '2027-03-03T12:00', '2027-03-03T13:00')),
      ...toMove.map((b) => () => t.patch(`/api/bookings/${b.id}`, { version: b.version, roomId: target.id, start: Z('2027-03-03T12:30'), end: Z('2027-03-03T13:30') })),
      ...toEdit.map((b) => () => t.patch(`/api/bookings/${b.id}`, { version: b.version, start: Z('2027-03-03T12:15'), end: Z('2027-03-03T13:15') })),
      ...toRestore.map((b) => () => t.post(`/api/bookings/${b.id}/restore`, {})),
      () => t.post('/api/bookings/import', { mode: 'partial', rows: [{ roomId: target.id, title: 'imp', organizer: 'imp@example.test', start: Z('2027-03-03T12:45'), end: Z('2027-03-03T13:45') }] }),
      () => t.post('/api/series', { roomId: target.id, title: 'ser', organizer: 'ser@example.test', start: Z('2027-03-02T12:00'), end: Z('2027-03-02T13:00'), recurrence: { frequency: 'daily', interval: 1, count: 2 } }),
    ];
    const res = await Promise.all(ops.map((f) => f()));
    t.ok(res.every((r) => r.status < 500), `no server errors: ${res.map((r) => r.status).join(',')}`);
    const list = await assertNoOverlap(t, target);
    t.ok(list.filter((b) => Date.parse(b.start) < Date.parse('2027-03-03T13:45:00Z') && Date.parse(endOf(b)) > Date.parse('2027-03-03T12:00:00Z')).length >= 1, 'something won');
    await assertNoOverlap(t, other);
  } },
  { id: 'promotion-once', title: 'concurrent frees promote an entry exactly once', async run(t) {
    for (let k = 0; k < 4; k++) {
      const room = await t.room();
      const b1 = await t.book(room, '2027-03-05T09:00', '2027-03-05T10:00');
      const b2 = await t.book(room, '2027-03-05T10:00', '2027-03-05T11:00');
      const b3 = await t.book(room, '2027-03-05T11:00', '2027-03-05T12:00');
      const e = t.expect(await join(t, room, '2027-03-05T09:00', '2027-03-05T12:00', { title: `Once ${k} ${t.uid()}` }), 201);
      await Promise.all([t.cancel(b1.id), t.cancel(b2.id), t.post(`/api/bookings/${b3.id}/cancel`, {}), t.patch(`/api/bookings/${b2.id}`, { version: 1, title: 'race' })]);
      const p = await entry(t, e.id);
      t.eq(p.status, 'promoted', 'promoted');
      const list = await assertNoOverlap(t, room);
      t.eq(list.filter((b) => b.title === e.title).length, 1, 'exactly one promoted booking');
    }
  } },
  { id: 'quota-race', env: { ROOM_BOOKING_WEEKLY_QUOTA_MINUTES: '120' }, title: 'concurrent bookings by one organizer stay within quota', async run(t) {
    const rooms = []; for (let i = 0; i < 10; i++) rooms.push(await t.room());
    const org = `race${t.uid()}@example.test`;
    const res = await burst(10, (i) => t.tryBook(rooms[i], '2027-03-02T09:00', '2027-03-02T10:00', { organizer: org }));
    t.ok(res.filter((r) => r.status === 201).length <= 2, `created ${res.filter((r) => r.status === 201).length}`);
    t.ok(res.every((r) => r.status === 201 || r.body?.code === 'QUOTA_EXCEEDED'), `codes ${res.map((r) => r.body?.code ?? r.status).join(',')}`);
    t.ok(t.expect(await t.get(`/api/organizers/${encodeURIComponent(org)}/usage?week=2027-W09`), 200).bookedMinutes <= 120, 'usage within quota');
  } },
  { id: 'closure-race', title: 'forced closure never coexists with a booking inside it', async run(t) {
    for (let k = 0; k < 3; k++) {
      const room = await t.room();
      const ops = [() => closure(t, room, '2027-03-06T09:00', '2027-03-06T13:00', { force: true }),
        ...Array.from({ length: 16 }, (_, i) => () => t.tryBook(room, `2027-03-06T${String(9 + Math.floor(i / 4)).padStart(2, '0')}:${['00', '15', '30', '45'][i % 4]}`, `2027-03-06T${String(9 + Math.floor(i / 4)).padStart(2, '0')}:${['15', '30', '45', '00'][i % 4]}`.replace(/T(\d\d):00$/, (m, h) => `T${String(Number(h) + 1).padStart(2, '0')}:00`)))];
      const res = await Promise.all(ops.map((f) => f()));
      t.eq(res[0].status, 201, 'closure created');
      const inside = t.expect(await t.get(`/api/rooms/${room.id}/bookings?from=2027-03-06T09:00:00Z&to=2027-03-06T13:00:00Z`), 200).filter(blocking);
      t.eq(inside.map((b) => b.id), [], 'no blocking booking inside closure');
    }
  } },
];
