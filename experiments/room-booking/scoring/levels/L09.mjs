import { Z } from '../lib.mjs';
export const series = (t, room, start, end, recurrence, over = {}) =>
  t.post('/api/series', { roomId: room.id, title: `Series ${t.uid()}`, organizer: `s${t.uid()}@example.test`, start: Z(start), end: Z(end), recurrence, ...over });
export const scenarios = [
  { id: 'daily', title: 'daily count series; read back; single bookings have null seriesId', async run(t) {
    const room = await t.room();
    const s = t.expect(await series(t, room, '2027-03-02T09:00', '2027-03-02T10:00', { frequency: 'daily', interval: 1, count: 5 }), 201);
    t.eq(s.occurrences.map((o) => o.start), ['02', '03', '04', '05', '06'].map((d) => `2027-03-${d}T09:00:00Z`), 'starts');
    t.ok(s.occurrences.every((o) => o.seriesId === s.id && o.status === 'confirmed' && o.end === o.start.replace('T09', 'T10')), 'occurrence fields');
    const g = t.expect(await t.get(`/api/series/${s.id}`), 200);
    t.eq([g.id, g.roomId, g.occurrences.map((o) => o.id)], [s.id, room.id, s.occurrences.map((o) => o.id)], 'get series');
    t.eq((await t.booking(s.occurrences[2].id)).seriesId, s.id, 'booking has seriesId');
    t.eq((await t.book(room, '2027-03-07T09:00', '2027-03-07T10:00')).seriesId, null, 'single null');
    const two = t.expect(await series(t, room, '2027-03-10T09:00', '2027-03-10T10:00', { frequency: 'daily', interval: 2, count: 3 }), 201);
    t.eq(two.occurrences.map((o) => o.start.slice(0, 10)), ['2027-03-10', '2027-03-12', '2027-03-14'], 'interval 2');
    t.expect(await t.get('/api/series/00000000-0000-4000-8000-000000000000'), 404, 'NOT_FOUND');
  } },
  { id: 'dst', title: 'weekly until series keeps local wall clock across DST', async run(t) {
    const room = await t.room({ timeZone: 'America/New_York' });
    const s = t.expect(await series(t, room, '2027-03-09T14:00', '2027-03-09T15:30', { frequency: 'weekly', interval: 1, until: '2027-03-30' }), 201);
    t.eq(s.occurrences.map((o) => [o.start, o.end]), [['2027-03-09T14:00:00Z', '2027-03-09T15:30:00Z'], ['2027-03-16T13:00:00Z', '2027-03-16T14:30:00Z'], ['2027-03-23T13:00:00Z', '2027-03-23T14:30:00Z'], ['2027-03-30T13:00:00Z', '2027-03-30T14:30:00Z']], 'UTC shifts');
    t.ok(s.occurrences.every((o) => o.localStart.endsWith('T09:00') && o.localEnd.endsWith('T10:30')), 'local stable');
    const lon = await t.room({ timeZone: 'Europe/London' });
    const w = t.expect(await series(t, lon, '2027-03-21T09:00', '2027-03-21T10:00', { frequency: 'weekly', interval: 1, count: 2 }), 201);
    t.eq(w.occurrences.map((o) => o.start), ['2027-03-21T09:00:00Z', '2027-03-28T08:00:00Z'], 'London DST');
  } },
  { id: 'conflict', title: 'conflicts reported for every occurrence and nothing created', async run(t) {
    const room = await t.room({ openingHours: { mon: [{ open: '08:00', close: '18:00' }], tue: [{ open: '08:00', close: '18:00' }], wed: [{ open: '08:00', close: '18:00' }], thu: [{ open: '08:00', close: '18:00' }], fri: [{ open: '08:00', close: '18:00' }] } });
    const x = await t.book(room, '2027-03-03T09:30', '2027-03-03T10:30');
    const y = await t.book(room, '2027-03-05T08:00', '2027-03-05T09:15');
    const r = t.expect(await series(t, room, '2027-03-02T09:00', '2027-03-02T10:00', { frequency: 'daily', interval: 1, count: 5 }), 409, 'SERIES_CONFLICT');
    t.eq(r.conflicts.map((c) => [new Date(c.occurrenceStart).toISOString(), c.conflictingBookingIds]), [['2027-03-03T09:00:00.000Z', [x.id]], ['2027-03-05T09:00:00.000Z', [y.id]]], 'conflicts (Saturday also outside hours, conflicts first)');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).length, 2, 'nothing created');
  } },
  { id: 'rules', title: 'earliest failing occurrence rule, length and validation', async run(t) {
    const room = await t.room();
    const r = t.expect(await series(t, room, '2027-05-01T09:00', '2027-05-01T10:00', { frequency: 'daily', interval: 1, count: 52 }), 400, 'TOO_FAR_AHEAD');
    t.sameInstant(r.occurrenceStart, '2027-05-30T09:00:00Z', 'occurrenceStart');
    const wk = await t.room({ openingHours: { mon: [{ open: '08:00', close: '18:00' }], tue: [{ open: '08:00', close: '18:00' }], wed: [{ open: '08:00', close: '18:00' }], thu: [{ open: '08:00', close: '18:00' }], fri: [{ open: '08:00', close: '18:00' }] } });
    const o = t.expect(await series(t, wk, '2027-03-03T09:00', '2027-03-03T10:00', { frequency: 'daily', interval: 1, count: 5 }), 400, 'OUTSIDE_OPENING_HOURS');
    t.sameInstant(o.occurrenceStart, '2027-03-06T09:00:00Z', 'Saturday');
    t.expect(await series(t, room, '2027-03-02T09:00', '2027-03-02T10:00', { frequency: 'daily', interval: 1, until: '2027-05-01' }), 400, 'SERIES_TOO_LONG');
    for (const rec of [{ frequency: 'daily', interval: 1, count: 2, until: '2027-03-10' }, { frequency: 'daily', interval: 1 }, { frequency: 'monthly', interval: 1, count: 2 }, { frequency: 'daily', interval: 5, count: 2 }, { frequency: 'daily', interval: 1, count: 0 }])
      t.expect(await series(t, room, '2027-03-02T09:00', '2027-03-02T10:00', rec), 400, 'VALIDATION_FAILED', JSON.stringify(rec));
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).length, 0, 'nothing created');
  } },
  { id: 'ui', ui: true, title: 'repeat weekly with occurrences creates the series', async run(t) {
    const room = await t.room();
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    const f = await t.scope('Book room');
    const title = `Weekly ${t.uid()}`;
    await f.getByLabel('Title', { exact: true }).fill(title);
    await f.getByLabel('Organizer', { exact: true }).fill('ui@example.test');
    await f.getByLabel('Start', { exact: true }).fill('2027-03-10T09:00');
    await f.getByLabel('End', { exact: true }).fill('2027-03-10T10:00');
    await (await t.select(f, 'Repeat')).selectOption({ label: 'Weekly' });
    await f.getByLabel('Occurrences', { exact: true }).fill('3');
    await p.getByRole('button', { name: 'Book room' }).click();
    await p.waitForFunction(async ([api, id]) => (await (await fetch(`${api}/api/rooms/${id}/bookings`)).json()).length === 3, [t.web, room.id], { timeout: 10000 }).catch(() => {});
    const list = t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200);
    t.eq(list.map((b) => b.start), ['2027-03-10T09:00:00Z', '2027-03-17T09:00:00Z', '2027-03-24T09:00:00Z'], 'weekly via UI');
    t.ok(list.every((b) => b.seriesId && b.seriesId === list[0].seriesId), 'one series');
    await p.getByText(title).first().waitFor();
  } },
];
