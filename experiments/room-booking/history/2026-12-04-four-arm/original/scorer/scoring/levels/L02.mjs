export const scenarios = [
  { id: 'create', title: 'create booking returns confirmed booking; get by id', async run(t) {
    const room = await t.room();
    const body = { roomId: room.id, title: '  Planning  ', organizer: ' ana@example.test ', start: '2027-03-02T09:00:00Z', end: '2027-03-02T10:00:00Z' };
    const b = t.expect(await t.post('/api/bookings', body), 201);
    t.eq([b.roomId, b.title, b.organizer, b.start, b.end, b.status], [room.id, 'Planning', 'ana@example.test', '2027-03-02T09:00:00Z', '2027-03-02T10:00:00Z', 'confirmed'], 'booking fields');
    const g = await t.booking(b.id);
    t.eq([g.id, g.start, g.end, g.status], [b.id, b.start, b.end, 'confirmed'], 'get booking');
  } },
  { id: 'normalize', title: 'offset instants are normalized to UTC Z', async run(t) {
    const room = await t.room();
    const b = await t.book(room, '2027-03-02T10:00:00+01:00', '2027-03-02T11:30:00+01:00');
    t.eq([b.start, b.end], ['2027-03-02T09:00:00Z', '2027-03-02T10:30:00Z'], 'normalized');
  } },
  { id: 'rules', title: 'validation, unknown room and interval rule order', async run(t) {
    const room = await t.room();
    const ok = { roomId: room.id, title: 'T', organizer: 'a@example.test', start: '2027-03-02T09:00:00Z', end: '2027-03-02T10:00:00Z' };
    const missing = '00000000-0000-4000-8000-000000000000';
    for (const bad of [{ title: '' }, { title: '   ' }, { title: 'x'.repeat(121) }, { organizer: 'nope' }, { organizer: 'a@b@c.test' }, { organizer: '@example.test' }, { start: 'not-a-date' }, { end: undefined }])
      t.expect(await t.post('/api/bookings', { ...ok, ...bad, roomId: missing }), 400, 'VALIDATION_FAILED', JSON.stringify(bad));
    t.expect(await t.post('/api/bookings', { ...ok, roomId: missing, end: ok.start }), 404, 'NOT_FOUND', 'unknown room before interval');
    t.expect(await t.post('/api/bookings', { ...ok, end: ok.start }), 400, 'INVALID_INTERVAL', 'end == start');
    t.expect(await t.post('/api/bookings', { ...ok, end: '2027-03-02T08:00:00Z' }), 400, 'INVALID_INTERVAL', 'end before start');
    t.expect(await t.post('/api/bookings', { ...ok, title: 'x'.repeat(120) }), 201, undefined, 'title 120 ok');
  } },
  { id: 'list', title: 'room bookings sorted and filtered by half-open overlap', async run(t) {
    const room = await t.room();
    const c = await t.book(room, '2027-03-02T12:00', '2027-03-02T13:00');
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const b = await t.book(room, '2027-03-02T10:00', '2027-03-02T11:00');
    const other = await t.room(); await t.book(other, '2027-03-02T09:00', '2027-03-02T10:00');
    const all = t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200);
    t.eq(all.map((x) => x.id), [a.id, b.id, c.id], 'sorted by start');
    const mid = t.expect(await t.get(`/api/rooms/${room.id}/bookings?from=2027-03-02T10:00:00Z&to=2027-03-02T12:00:00Z`), 200);
    t.eq(mid.map((x) => x.id), [b.id], 'from/to half-open');
    const early = t.expect(await t.get(`/api/rooms/${room.id}/bookings?from=2027-03-02T09:30:00Z&to=2027-03-02T10:00:00Z`), 200);
    t.eq(early.map((x) => x.id), [a.id], 'overlap at start');
    t.expect(await t.get('/api/rooms/00000000-0000-4000-8000-000000000000/bookings'), 404, 'NOT_FOUND');
    t.expect(await t.get('/api/bookings/00000000-0000-4000-8000-000000000000'), 404, 'NOT_FOUND');
  } },
  { id: 'ui', ui: true, title: 'room page books a room through the form', async run(t) {
    const room = await t.room({ name: `Page Room ${t.uid()}` });
    const p = t.page;
    await p.goto('/');
    await p.getByRole('link', { name: room.name }).click();
    await p.waitForURL(`**/rooms/${room.id}`);
    await p.getByRole('heading', { name: room.name }).first().waitFor();
    const title = `UI booking ${t.uid()}`;
    const f = await t.scope('Book room');
    await f.getByLabel('Title', { exact: true }).fill(title);
    await f.getByLabel('Organizer', { exact: true }).fill('ui@example.test');
    await f.getByLabel('Start', { exact: true }).fill('2027-03-03T09:00');
    await f.getByLabel('End', { exact: true }).fill('2027-03-03T10:30');
    await p.getByRole('button', { name: 'Book room' }).click();
    await p.getByRole('heading', { name: 'Bookings' }).waitFor();
    await p.getByText(title).first().waitFor();
    const list = t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200);
    t.eq(list.map((b) => [b.title, b.start, b.end]), [[title, '2027-03-03T09:00:00Z', '2027-03-03T10:30:00Z']], 'persisted via UI');
  } },
];
