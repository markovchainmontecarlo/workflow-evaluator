import { Z } from '../lib.mjs';
import { series } from './L09.mjs';
import { closure } from './L11.mjs';
import { join, entry } from './L12.mjs';
import { history } from './L14.mjs';
export const holiday = (t, date, name = 'Holiday', headers) => t.post('/api/holidays', { date, name }, headers);
export const scenarios = [
  { id: 'crud', title: 'create, list and delete holidays', async run(t) {
    const b = t.expect(await holiday(t, '2027-04-02', 'Good Friday'), 201);
    t.eq([b.date, b.name, b.cancelledBookingIds], ['2027-04-02', 'Good Friday', []], 'created');
    const a = t.expect(await holiday(t, '2027-03-17', 'Saint Patrick'), 201);
    t.eq(t.expect(await t.get('/api/holidays'), 200).map((h) => h.id), [a.id, b.id], 'sorted');
    t.expect(await holiday(t, '2027-02-30', 'Bad'), 400, 'VALIDATION_FAILED');
    t.expect(await t.del(`/api/holidays/${a.id}`), 204);
    t.expect(await t.del(`/api/holidays/${a.id}`), 404, 'NOT_FOUND');
  } },
  { id: 'local-date', title: 'holiday applies on the local date of each room', async run(t) {
    t.expect(await holiday(t, '2027-03-10'), 201);
    const ny = await t.room({ timeZone: 'America/New_York' }); const utc = await t.room(); const akl = await t.room({ timeZone: 'Pacific/Auckland' });
    t.expect(await t.tryBook(ny, '2027-03-11T03:00', '2027-03-11T04:00'), 409, 'HOLIDAY', 'NY evening of Mar 10');
    await t.book(utc, '2027-03-11T03:00', '2027-03-11T04:00');
    t.expect(await t.tryBook(akl, '2027-03-09T12:00', '2027-03-09T13:00'), 409, 'HOLIDAY', 'Auckland morning of Mar 10');
    const x = await t.book(utc, '2027-03-11T09:00', '2027-03-11T10:00');
    t.expect(await t.patch(`/api/bookings/${x.id}`, { version: 1, start: Z('2027-03-10T09:00'), end: Z('2027-03-10T10:00') }), 409, 'HOLIDAY', 'edit');
    const hr = await t.room({ openingHours: { wed: [{ open: '10:00', close: '12:00' }] } });
    t.expect(await closure(t, hr, '2027-03-10T00:00', '2027-03-11T00:00'), 201);
    t.expect(await t.tryBook(hr, '2027-03-10T09:00', '2027-03-10T10:00'), 400, 'OUTSIDE_OPENING_HOURS', 'hours first');
    t.expect(await t.tryBook(hr, '2027-03-10T10:00', '2027-03-10T11:00'), 409, 'HOLIDAY', 'holiday before closure');
  } },
  { id: 'series', title: 'skipHolidays omits occurrences; otherwise SERIES_CONFLICT', async run(t) {
    t.expect(await holiday(t, '2027-03-24'), 201);
    const room = await t.room();
    const r = t.expect(await series(t, room, '2027-03-22T09:00', '2027-03-22T10:00', { frequency: 'daily', interval: 1, count: 5 }), 409, 'SERIES_CONFLICT');
    t.eq(r.conflicts.map((c) => [new Date(c.occurrenceStart).toISOString(), c.holiday]), [['2027-03-24T09:00:00.000Z', true]], 'holiday conflict');
    const s = t.expect(await series(t, room, '2027-03-22T09:00', '2027-03-22T10:00', { frequency: 'daily', interval: 1, count: 5 }, { skipHolidays: true }), 201);
    t.eq(s.occurrences.map((o) => o.start.slice(0, 10)), ['2027-03-22', '2027-03-23', '2027-03-25', '2027-03-26'], 'skipped');
  } },
  { id: 'existing', title: 'new holiday cancels future bookings and waitlist entries on that date', async run(t) {
    const room = await t.room(); const ny = await t.room({ timeZone: 'America/New_York' });
    const a = await t.book(room, '2027-03-12T09:00', '2027-03-12T10:00');
    const b = await t.book(ny, '2027-03-13T02:00', '2027-03-13T03:00'); // Mar 12 21:00 EST
    const keep = await t.book(room, '2027-03-13T02:00', '2027-03-13T03:00');
    const e = t.expect(await join(t, room, '2027-03-12T09:00', '2027-03-12T10:00'), 201);
    const h = t.expect(await holiday(t, '2027-03-12', 'Founders', { 'X-Actor': 'hr@example.test' }), 201);
    t.eq(h.cancelledBookingIds, [a.id, b.id].sort(), 'cancelled ids');
    const ca = await t.booking(a.id);
    t.eq([ca.status, ca.cancellationReason], ['cancelled', 'holiday'], 'reason');
    t.eq([(await history(t, a.id)).at(-1).type, (await history(t, a.id)).at(-1).actor], ['cancelled', 'hr@example.test'], 'event');
    t.eq((await entry(t, e.id)).status, 'cancelled', 'waitlist cancelled');
    t.eq((await t.booking(keep.id)).status, 'confirmed', 'other date kept');
  } },
  { id: 'report', title: 'utilization has no open minutes on holidays', async run(t) {
    t.expect(await holiday(t, '2027-03-15'), 201);
    const room = await t.room();
    const r = t.expect(await t.get('/api/reports/utilization?from=2027-03-15&to=2027-03-16'), 200).rows.find((x) => x.roomId === room.id);
    t.eq(r.openMinutes, 1440, 'one open day');
  } },
  { id: 'ui', ui: true, title: 'holidays page adds a holiday', async run(t) {
    const p = t.page;
    await p.goto('/holidays');
    const name = `Hol ${t.uid()}`;
    await p.getByLabel('Date', { exact: true }).fill('2027-04-20');
    await p.getByLabel('Name', { exact: true }).fill(name);
    await p.getByRole('button', { name: 'Add holiday' }).click();
    await t.until(async () => t.expect(await t.get('/api/holidays'), 200).some((h) => h.name === name && h.date === '2027-04-20'), 'holiday saved');
    await p.getByText(name).first().waitFor();
  } },
];
