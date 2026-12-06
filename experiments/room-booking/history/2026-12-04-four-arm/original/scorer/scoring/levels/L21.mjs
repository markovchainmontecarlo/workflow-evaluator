import { closure } from './L11.mjs';
const report = async (t, q) => t.expect(await t.get(`/api/reports/utilization?${q}`), 200, undefined, `report ${q}`).rows;
const pick = (rows, room) => rows.filter((r) => r.roomId === room.id);
const weekdays = Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri'].map((d) => [d, [{ open: '09:00', close: '17:00' }]]));
export const scenarios = [
  { id: 'basic', title: '24/7 room open and booked minutes', async run(t) {
    const room = await t.room();
    await t.book(room, '2027-03-02T09:00', '2027-03-02T12:00');
    const c = await t.book(room, '2027-03-02T13:00', '2027-03-02T14:00'); await t.cancel(c.id);
    await t.book(room, '2027-03-03T23:00', '2027-03-04T01:00');
    const [r] = pick(await report(t, 'from=2027-03-02&to=2027-03-03'), room);
    t.eq([r.name, r.openMinutes, r.bookedMinutes, r.utilization], [room.name, 2880, 240, 0.0833], 'two days');
    const [z] = pick(await report(t, 'from=2027-03-05&to=2027-03-05'), room);
    t.eq([z.openMinutes, z.bookedMinutes, z.utilization], [1440, 0, 0], 'empty day');
  } },
  { id: 'dst', title: 'local day lengths across daylight saving', async run(t) {
    const ny = await t.room({ timeZone: 'America/New_York' }); const lon = await t.room({ timeZone: 'Europe/London' });
    t.eq(pick(await report(t, 'from=2027-03-14&to=2027-03-14'), ny)[0].openMinutes, 1380, 'NY spring forward');
    t.eq(pick(await report(t, 'from=2027-03-28&to=2027-03-28'), lon)[0].openMinutes, 1380, 'London spring forward');
    t.eq(pick(await report(t, 'from=2027-03-27&to=2027-03-27'), lon)[0].openMinutes, 1440, 'normal day');
  } },
  { id: 'hours-closures', title: 'opening hours and closures shape open minutes', async run(t) {
    const room = await t.room({ timeZone: 'America/New_York', openingHours: weekdays });
    await closure(t, room, '2027-03-02T17:00', '2027-03-02T18:00');
    await closure(t, room, '2027-03-02T23:00', '2027-03-03T01:00');
    await t.book(room, '2027-03-03T14:00', '2027-03-03T16:00');
    const [r] = pick(await report(t, 'from=2027-03-01&to=2027-03-07'), room);
    t.eq([r.openMinutes, r.bookedMinutes, r.utilization], [2340, 120, 0.0513], 'week');
  } },
  { id: 'statuses', title: 'released counts until releasedAt; pending counts nothing', async run(t) {
    const room = await t.room(); const appr = await t.room({ requiresApproval: true });
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T11:00');
    await t.book(appr, '2027-03-02T09:00', '2027-03-02T11:00');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-02T09:30:00Z' });
    t.ok(t.expect(await t.post('/api/jobs/release-no-shows', {}), 200).releasedBookingIds.includes(a.id), 'released');
    const rows = await report(t, 'from=2027-03-02&to=2027-03-02');
    t.eq(pick(rows, room)[0].bookedMinutes, 30, 'released partial');
    t.eq(pick(rows, appr)[0].bookedMinutes, 0, 'pending none');
  } },
  { id: 'grouping', title: 'groupBy=day rows and sorting; range limit', async run(t) {
    const u = t.uid();
    const b = await t.room({ name: `rep ${u} B` }); const a = await t.room({ name: `REP ${u} a` });
    await t.book(a, '2027-03-03T10:00', '2027-03-03T11:00');
    const rows = (await report(t, 'from=2027-03-02&to=2027-03-03&groupBy=day')).filter((r) => r.roomId === a.id || r.roomId === b.id);
    t.eq(rows.map((r) => [r.roomId, r.date, r.bookedMinutes]), [[a.id, '2027-03-02', 0], [a.id, '2027-03-03', 60], [b.id, '2027-03-02', 0], [b.id, '2027-03-03', 0]], 'per day sorted');
    const plain = (await report(t, 'from=2027-03-02&to=2027-03-03')).filter((r) => r.roomId === a.id || r.roomId === b.id);
    t.eq(plain.map((r) => r.roomId), [a.id, b.id], 'sorted by name');
    t.expect(await t.get('/api/reports/utilization?from=2027-03-01&to=2027-04-01'), 400, 'VALIDATION_FAILED');
    t.expect(await t.get('/api/reports/utilization?from=2027-03-01'), 400, 'VALIDATION_FAILED');
    t.expect(await t.get('/api/reports/utilization?from=2027-03-01&to=2027-03-31'), 200, undefined, '31 days ok');
  } },
  { id: 'ui', ui: true, title: 'reports page shows utilization percentage', async run(t) {
    const room = await t.room({ name: `Report UI ${t.uid()}` });
    await t.book(room, '2027-03-10T00:00', '2027-03-10T06:00');
    const p = t.page;
    await p.goto('/reports');
    await p.getByRole('heading', { name: 'Utilization' }).waitFor();
    await p.getByLabel('From', { exact: true }).fill('2027-03-10');
    await p.getByLabel('To', { exact: true }).fill('2027-03-10');
    await p.getByRole('button', { name: 'Run report' }).click();
    const row = p.getByRole('row').filter({ hasText: room.name });
    await row.first().waitFor();
    t.ok(/25(\.0+)?\s?%/.test(await row.first().innerText()), 'shows 25%');
  } },
];
