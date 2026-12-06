import { NOW } from '../lib.mjs';
export const scenarios = [
  { id: 'create', title: 'create returns trimmed room; get by id', async run(t) {
    const name = `  Atlas ${t.uid()}  `;
    const r = t.expect(await t.post('/api/rooms', { name, capacity: 12 }), 201);
    t.eq([r.name, r.capacity], [name.trim(), 12], 'room fields');
    t.ok(typeof r.id === 'string' && r.id.length > 0, 'id present');
    const g = t.expect(await t.get(`/api/rooms/${r.id}`), 200);
    t.eq([g.id, g.name, g.capacity], [r.id, r.name, 12], 'get by id');
  } },
  { id: 'duplicate', title: 'duplicate name ignoring case and spaces is 409', async run(t) {
    const base = `Boreal ${t.uid()}`;
    await t.room({ name: base });
    t.expect(await t.post('/api/rooms', { name: `  ${base.toUpperCase()} `, capacity: 3 }), 409, 'ROOM_NAME_TAKEN');
  } },
  { id: 'validation', title: 'invalid name or capacity is 400 VALIDATION_FAILED', async run(t) {
    for (const body of [{ name: '', capacity: 5 }, { name: '   ', capacity: 5 }, { name: 'x'.repeat(81), capacity: 5 },
      { name: `V ${t.uid()}`, capacity: 0 }, { name: `V ${t.uid()}`, capacity: 501 }, { name: `V ${t.uid()}`, capacity: 2.5 },
      { capacity: 5 }, { name: `V ${t.uid()}` }])
      t.expect(await t.post('/api/rooms', body), 400, 'VALIDATION_FAILED', JSON.stringify(body));
    t.expect(await t.post('/api/rooms', { name: 'y'.repeat(80), capacity: 500 }), 201, undefined, 'boundary 80/500');
    t.expect(await t.post('/api/rooms', { name: `B ${t.uid()}`, capacity: 1 }), 201, undefined, 'boundary capacity 1');
  } },
  { id: 'order', title: 'list sorted by name case-insensitively', async run(t) {
    const u = t.uid();
    for (const n of [`zz-${u}-b`, `ZZ-${u}-A`, `zz-${u}-c`]) await t.room({ name: n });
    const list = t.expect(await t.get('/api/rooms'), 200);
    const mine = list.map((r) => r.name).filter((n) => n.toLowerCase().startsWith(`zz-${u}`.toLowerCase()));
    t.eq(mine, [`ZZ-${u}-A`, `zz-${u}-b`, `zz-${u}-c`], 'order');
  } },
  { id: 'not-found', title: 'unknown or malformed id is 404 NOT_FOUND', async run(t) {
    t.expect(await t.get('/api/rooms/00000000-0000-4000-8000-000000000000'), 404, 'NOT_FOUND');
    t.expect(await t.get('/api/rooms/not-a-uuid'), 404, 'NOT_FOUND');
  } },
  { id: 'clock', title: 'health reports ROOM_BOOKING_NOW', async run(t) {
    const h = t.expect(await t.get('/api/health'), 200);
    t.sameInstant(h.now, NOW, 'health now');
    t.ok(/Z$/.test(h.now), 'now ends with Z');
    await t.restart({ ROOM_BOOKING_NOW: '2027-04-05T10:15:00+02:00' });
    t.sameInstant((await t.get('/api/health')).body?.now, '2027-04-05T08:15:00Z', 'health now after restart');
  } },
  { id: 'origin', title: 'untrusted writes are 403 and change nothing', async run(t) {
    const name = `Origin ${t.uid()}`;
    t.expect(await t.post('/api/rooms', { name, capacity: 2 }, { Origin: 'https://evil.example' }), 403);
    t.expect(await t.post('/api/rooms', { name, capacity: 2 }, { Origin: null }), 403);
    const list = t.expect(await t.get('/api/rooms'), 200);
    t.ok(!list.some((r) => r.name === name), 'no room created');
  } },
  { id: 'persist', title: 'rooms survive API restart', async run(t) {
    const r = await t.room();
    await t.restart({});
    t.expect(await t.get(`/api/rooms/${r.id}`), 200);
  } },
  { id: 'ui', ui: true, title: 'Rooms section adds, lists, rejects duplicates, persists', async run(t) {
    const p = t.page; const name = `UI Room ${t.uid()}`;
    await p.goto('/');
    await p.getByRole('heading', { name: 'Rooms' }).waitFor();
    await p.getByLabel('Room name', { exact: true }).fill(name);
    await p.getByLabel('Capacity', { exact: true }).fill('7');
    await p.getByRole('button', { name: 'Add room' }).click();
    await p.getByText(name, { exact: true }).first().waitFor();
    await p.getByText('Capacity 7').first().waitFor();
    await p.reload();
    await p.getByText(name, { exact: true }).first().waitFor();
    await p.getByLabel('Room name', { exact: true }).fill(name.toLowerCase());
    await p.getByLabel('Capacity', { exact: true }).fill('3');
    await p.getByRole('button', { name: 'Add room' }).click();
    await p.getByRole('alert').filter({ hasText: 'already exists' }).first().waitFor();
  } },
];
