const weekdays = { mon: [{ open: '09:00', close: '17:00' }], tue: [{ open: '09:00', close: '12:00' }, { open: '13:00', close: '17:00' }], wed: [{ open: '09:00', close: '17:00' }], thu: [{ open: '09:00', close: '17:00' }], fri: [{ open: '09:00', close: '17:00' }] };
export const scenarios = [
  { id: 'timezone', title: 'room time zone default, validation and patch', async run(t) {
    t.eq((await t.room()).timeZone, 'UTC', 'default');
    t.eq((await t.room()).openingHours, null, 'default hours');
    const r = await t.room({ timeZone: 'Europe/London' });
    t.eq(r.timeZone, 'Europe/London', 'set');
    t.expect(await t.post('/api/rooms', { name: `TZ ${t.uid()}`, capacity: 3, timeZone: 'Mars/Base' }), 400, 'VALIDATION_FAILED');
    t.eq(t.expect(await t.patch(`/api/rooms/${r.id}`, { timeZone: 'Asia/Kolkata' }), 200).timeZone, 'Asia/Kolkata', 'patched');
    t.expect(await t.patch(`/api/rooms/${r.id}`, { timeZone: 'Nowhere/Land' }), 400, 'VALIDATION_FAILED');
  } },
  { id: 'hours-validation', title: 'opening hours validated and returned', async run(t) {
    const r = await t.room({ timeZone: 'America/New_York', openingHours: weekdays });
    t.eq(r.openingHours, weekdays, 'returned');
    for (const bad of [{ mon: [{ open: '09:00', close: '08:00' }] }, { mon: [{ open: '09:10', close: '10:00' }] }, { mon: [{ open: '09:00', close: '12:00' }, { open: '11:00', close: '13:00' }] }, { funday: [{ open: '09:00', close: '10:00' }] }, { mon: [{ open: '9am', close: '10:00' }] }])
      t.expect(await t.post('/api/rooms', { name: `H ${t.uid()}`, capacity: 3, openingHours: bad }), 400, 'VALIDATION_FAILED', JSON.stringify(bad));
    const p = t.expect(await t.patch(`/api/rooms/${r.id}`, { openingHours: null }), 200);
    t.eq(p.openingHours, null, 'patched to null');
  } },
  { id: 'inside-hours', title: 'bookings must fit one local opening interval; local times returned', async run(t) {
    const room = await t.room({ timeZone: 'America/New_York', openingHours: weekdays });
    const ok = await t.book(room, '2027-03-02T14:00', '2027-03-02T15:00'); // Tue 09:00-10:00 EST
    t.eq([ok.timeZone, ok.localStart, ok.localEnd], ['America/New_York', '2027-03-02T09:00', '2027-03-02T10:00'], 'local fields');
    t.expect(await t.tryBook(room, '2027-03-02T13:45', '2027-03-02T14:30'), 400, 'OUTSIDE_OPENING_HOURS', 'before open');
    t.expect(await t.tryBook(room, '2027-03-02T16:30', '2027-03-02T18:30'), 400, 'OUTSIDE_OPENING_HOURS', 'spans lunch gap');
    t.expect(await t.tryBook(room, '2027-03-06T15:00', '2027-03-06T16:00'), 400, 'OUTSIDE_OPENING_HOURS', 'Saturday closed');
    await t.book(room, '2027-03-02T18:00', '2027-03-02T22:00'); // Tue 13:00-17:00 EST
    const dst = await t.book(room, '2027-03-16T13:00', '2027-03-16T14:00'); // Tue 09:00 EDT
    t.eq(dst.localStart, '2027-03-16T09:00', 'after DST');
    t.expect(await t.tryBook(room, '2027-03-16T12:00', '2027-03-16T13:00'), 400, 'OUTSIDE_OPENING_HOURS', '08:00 EDT');
  } },
  { id: 'order-edit', title: 'hours rule precedes conflicts and applies to edits', async run(t) {
    const room = await t.room({ timeZone: 'Europe/London', openingHours: { tue: [{ open: '08:00', close: '18:00' }] } });
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    t.expect(await t.tryBook(room, '2027-03-02T07:00', '2027-03-02T09:30'), 400, 'OUTSIDE_OPENING_HOURS', 'before conflict');
    t.expect(await t.tryBook(room, '2027-06-01T07:00', '2027-06-01T09:30'), 400, 'TOO_FAR_AHEAD', 'ahead before hours');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: a.version, start: '2027-03-02T10:30:00Z', end: '2027-03-02T18:15:00Z' }), 400, 'OUTSIDE_OPENING_HOURS', 'edit');
    const kol = await t.room({ timeZone: 'Asia/Kolkata' });
    const k = await t.book(kol, '2027-03-02T03:30', '2027-03-02T04:30');
    t.eq([k.localStart, k.localEnd], ['2027-03-02T09:00', '2027-03-02T10:00'], 'half-hour offset');
  } },
  { id: 'availability', title: 'availability respects opening hours', async run(t) {
    const u = t.uid();
    const open = await t.room({ name: `AV ${u} open`, capacity: 77 });
    const shut = await t.room({ name: `AV ${u} shut`, capacity: 77, timeZone: 'America/New_York', openingHours: weekdays });
    const ids = (q) => t.get(`/api/availability?${q}&minCapacity=77`).then((r) => t.expect(r, 200).map((x) => x.id));
    t.eq(await ids('start=2027-03-02T14:00:00Z&end=2027-03-02T15:00:00Z'), [open.id, shut.id], 'both open');
    t.eq(await ids('start=2027-03-02T12:00:00Z&end=2027-03-02T13:00:00Z'), [open.id], 'shut excluded');
  } },
  { id: 'ui', ui: true, title: 'room page shows times in room time zone', async run(t) {
    const room = await t.room({ timeZone: 'America/New_York' });
    const b = await t.book(room, '2027-03-09T14:00', '2027-03-09T15:30', { title: `TZ show ${t.uid()}` });
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByText('Times shown in America/New_York').first().waitFor();
    await p.getByText(b.title).first().waitFor();
    const text = await p.locator('body').innerText();
    t.ok(/(^|[^0-9])0?9:00/.test(text) && /(^|[^0-9])10:30/.test(text) && !/(^|[^0-9])14:00/.test(text), `local times shown: ${text.slice(0, 400)}`);
  } },
];
