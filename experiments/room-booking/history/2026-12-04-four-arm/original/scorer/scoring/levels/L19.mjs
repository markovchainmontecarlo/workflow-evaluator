import { Z } from '../lib.mjs';
import { history } from './L14.mjs';
const row = (t, room, start, end, over = {}) => ({ roomId: room.id, title: `Imp ${t.uid()}`, organizer: `i${t.uid()}@example.test`, start: Z(start), end: Z(end), ...over });
const imp = (t, mode, rows) => t.post('/api/bookings/import', { mode, rows });
export const scenarios = [
  { id: 'all-ok', title: 'all_or_nothing creates every row', async run(t) {
    const room = await t.room();
    const rows = [row(t, room, '2027-03-02T09:00', '2027-03-02T10:00'), row(t, room, '2027-03-02T10:00', '2027-03-02T11:00', { attendees: 3 }), row(t, room, '2027-03-03T09:00', '2027-03-03T10:00')];
    const r = t.expect(await imp(t, 'all_or_nothing', rows), 201);
    t.eq(r.results.map((x) => [x.index, x.ok]), [[0, true], [1, true], [2, true]], 'results');
    for (const [i, x] of r.results.entries()) {
      const b = await t.booking(x.bookingId);
      t.eq([b.title, b.start, b.attendees ?? 1], [rows[i].title, rows[i].start, rows[i].attendees ?? 1], `row ${i}`);
      t.eq((await history(t, b.id)).map((e) => e.type), ['created'], 'created event');
    }
  } },
  { id: 'all-rejected', title: 'all_or_nothing rejects with per-row codes and creates nothing', async run(t) {
    const room = await t.room();
    const x = await t.book(room, '2027-03-04T09:00', '2027-03-04T10:00');
    const rows = [row(t, room, '2027-03-04T11:00', '2027-03-04T12:00'), row(t, room, '2027-03-04T09:30', '2027-03-04T10:30'), row(t, room, '2027-03-04T11:30', '2027-03-04T12:30'), row(t, room, '2027-03-04T13:10', '2027-03-04T14:00'), row(t, { id: '00000000-0000-4000-8000-000000000000' }, '2027-03-04T13:00', '2027-03-04T14:00')];
    const r = t.expect(await imp(t, 'all_or_nothing', rows), 409, 'IMPORT_REJECTED');
    t.eq(r.results.map((y) => [y.index, y.ok, y.code ?? null]), [[0, true, null], [1, false, 'BOOKING_CONFLICT'], [2, false, 'BOOKING_CONFLICT'], [3, false, 'NOT_ON_GRID'], [4, false, 'NOT_FOUND']], 'codes');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).map((b) => b.id), [x.id], 'nothing created');
  } },
  { id: 'partial', title: 'partial creates valid rows; in-batch conflicts lose to earlier rows', async run(t) {
    const room = await t.room();
    const rows = [row(t, room, '2027-03-05T09:00', '2027-03-05T10:00'), row(t, room, '2027-03-05T09:30', '2027-03-05T10:30'), row(t, room, '2027-03-05T10:00', '2027-03-05T11:00'), row(t, room, '2027-02-20T09:00', '2027-02-20T10:00')];
    const r = t.expect(await imp(t, 'partial', rows), 200);
    t.eq(r.results.map((y) => [y.index, y.ok, y.code ?? null]), [[0, true, null], [1, false, 'BOOKING_CONFLICT'], [2, true, null], [3, false, 'IN_PAST']], 'results');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).map((b) => b.id).sort(), [r.results[0].bookingId, r.results[2].bookingId].sort(), 'created rows');
  } },
  { id: 'quota', env: { ROOM_BOOKING_WEEKLY_QUOTA_MINUTES: '120' }, title: 'quota accumulates within the import', async run(t) {
    const room = await t.room(); const org = `iq${t.uid()}@example.test`;
    const rows = ['09', '11', '13'].map((h) => row(t, room, `2027-03-06T${h}:00`, `2027-03-06T${h}:00`.replace(/T(\d\d)/, (m, x) => `T${Number(x) + 1}`), { organizer: org }));
    const r = t.expect(await imp(t, 'partial', rows), 200);
    t.eq(r.results.map((y) => y.code ?? 'ok'), ['ok', 'ok', 'QUOTA_EXCEEDED'], 'third over quota');
  } },
  { id: 'limits', title: 'row count limits', async run(t) {
    const room = await t.room();
    t.expect(await imp(t, 'partial', []), 400, 'VALIDATION_FAILED');
    t.expect(await imp(t, 'partial', Array.from({ length: 201 }, (_, i) => row(t, room, '2027-03-07T09:00', '2027-03-07T10:00'))), 400, 'VALIDATION_FAILED');
    t.expect(await imp(t, 'sometimes', [row(t, room, '2027-03-07T09:00', '2027-03-07T10:00')]), 400, 'VALIDATION_FAILED');
    const many = Array.from({ length: 200 }, (_, i) => row(t, room, new Date(Date.parse('2027-03-08T00:00:00Z') + i * 15 * 60000).toISOString(), new Date(Date.parse('2027-03-08T00:15:00Z') + i * 15 * 60000).toISOString()));
    t.eq(t.expect(await imp(t, 'all_or_nothing', many), 201).results.length, 200, '200 rows');
  } },
  { id: 'ui', ui: true, title: 'import page imports CSV and shows results', async run(t) {
    const room = await t.room();
    const csv = ['roomId,title,organizer,start,end,attendees', `${room.id},CSV one,csv@example.test,2027-03-22T09:00:00Z,2027-03-22T10:00:00Z,2`, `${room.id},CSV two,csv@example.test,2027-03-22T09:30:00Z,2027-03-22T10:30:00Z,1`].join('\n');
    const p = t.page;
    await p.goto('/import');
    await p.getByRole('button', { name: 'Import', exact: true }).waitFor();
    await (await t.textArea(p, 'CSV')).fill(csv);
    await (await t.select(p, 'Mode')).selectOption('partial');
    await p.getByRole('button', { name: 'Import' }).click();
    await t.until(async () => t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).some((b) => b.title === 'CSV one'), 'row imported');
    await p.getByRole('table').first().waitFor();
    t.ok((await p.getByRole('table').first().getByRole('row').count()) >= 2, 'result rows');
    await p.getByText('BOOKING_CONFLICT').first().waitFor().catch(async () => { await p.getByText(/conflict/i).first().waitFor(); });
  } },
];
