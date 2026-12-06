const avail = (t, q) => t.get(`/api/availability?${q}`);
export const scenarios = [
  { id: 'features', title: 'features sorted, deduplicated, validated, default []', async run(t) {
    const r = await t.room({ features: ['whiteboard', 'projector', 'whiteboard'] });
    t.eq(r.features, ['projector', 'whiteboard'], 'sorted unique');
    t.eq((await t.room()).features, [], 'default');
    t.expect(await t.post('/api/rooms', { name: `F ${t.uid()}`, capacity: 3, features: ['coffee'] }), 400, 'VALIDATION_FAILED');
    const g = t.expect(await t.get(`/api/rooms/${r.id}`), 200);
    t.eq(g.features, ['projector', 'whiteboard'], 'get');
    t.ok(t.expect(await t.get('/api/rooms'), 200).every((x) => Array.isArray(x.features)), 'list has features');
  } },
  { id: 'patch', title: 'PATCH room updates fields with validation and uniqueness', async run(t) {
    const a = await t.room(); const b = await t.room();
    const p = t.expect(await t.patch(`/api/rooms/${a.id}`, { capacity: 20, features: ['video'] }), 200);
    t.eq([p.name, p.capacity, p.features], [a.name, 20, ['video']], 'patched');
    t.expect(await t.patch(`/api/rooms/${a.id}`, { name: a.name.toUpperCase() }), 200, undefined, 'own name allowed');
    t.expect(await t.patch(`/api/rooms/${a.id}`, { name: ` ${b.name.toLowerCase()} ` }), 409, 'ROOM_NAME_TAKEN');
    t.expect(await t.patch(`/api/rooms/${a.id}`, { capacity: 0 }), 400, 'VALIDATION_FAILED');
    t.expect(await t.patch('/api/rooms/00000000-0000-4000-8000-000000000000', { capacity: 3 }), 404, 'NOT_FOUND');
    t.eq(t.expect(await t.get(`/api/rooms/${a.id}`), 200).capacity, 20, 'persisted');
  } },
  { id: 'search', title: 'availability filters capacity, features and bookings; sorted', async run(t) {
    const u = t.uid();
    const small = await t.room({ name: `S ${u} b`, capacity: 4, features: ['projector'] });
    const mid1 = await t.room({ name: `S ${u} B2`, capacity: 8, features: ['projector', 'video'] });
    const mid0 = await t.room({ name: `S ${u} a`, capacity: 8, features: ['projector', 'video', 'whiteboard'] });
    const busy = await t.room({ name: `S ${u} busy`, capacity: 8, features: ['projector', 'video'] });
    const big = await t.room({ name: `S ${u} big`, capacity: 30, features: [] });
    await t.book(busy, '2027-03-05T09:30', '2027-03-05T10:30');
    const cancelled = await t.book(mid1, '2027-03-05T09:00', '2027-03-05T10:00'); await t.cancel(cancelled.id);
    await t.book(mid0, '2027-03-05T10:00', '2027-03-05T11:00');
    const ids = (res) => t.expect(res, 200).map((r) => r.id).filter((id) => [small, mid1, mid0, busy, big].some((x) => x.id === id));
    t.eq(ids(await avail(t, 'start=2027-03-05T09:00:00Z&end=2027-03-05T10:00:00Z&minCapacity=5&features=projector,video')), [mid0.id, mid1.id], 'filter+sort');
    t.eq(ids(await avail(t, 'start=2027-03-05T09:00:00Z&end=2027-03-05T10:00:00Z')), [small.id, mid0.id, mid1.id, big.id], 'no filters');
    const item = t.expect(await avail(t, 'start=2027-03-05T09:00:00Z&end=2027-03-05T10:00:00Z&minCapacity=30'), 200).find((r) => r.id === big.id);
    t.eq(item && { name: item.name, capacity: item.capacity, features: item.features }, { name: big.name, capacity: 30, features: [] }, 'item shape');
  } },
  { id: 'errors', title: 'invalid availability queries', async run(t) {
    t.expect(await avail(t, 'start=2027-03-05T10:00:00Z&end=2027-03-05T09:00:00Z'), 400, 'INVALID_INTERVAL');
    t.expect(await avail(t, 'start=2027-03-05T10:00:00Z'), 400, 'VALIDATION_FAILED');
    t.expect(await avail(t, 'start=yesterday&end=2027-03-05T09:00:00Z'), 400, 'VALIDATION_FAILED');
    t.expect(await avail(t, 'start=2027-03-05T09:00:00Z&end=2027-03-05T10:00:00Z&minCapacity=abc'), 400, 'VALIDATION_FAILED');
  } },
  { id: 'ui', ui: true, title: 'find page searches and lists available rooms', async run(t) {
    const u = t.uid();
    const hit = await t.room({ name: `Find ${u} hit`, capacity: 40, features: ['whiteboard'] });
    const busy = await t.room({ name: `Find ${u} busy`, capacity: 40, features: ['whiteboard'] });
    await t.book(busy, '2027-03-06T09:00', '2027-03-06T10:00');
    const p = t.page;
    await p.goto('/find');
    await p.getByRole('heading', { name: 'Find a room' }).waitFor();
    await p.getByLabel('Start', { exact: true }).fill('2027-03-06T09:00');
    await p.getByLabel('End', { exact: true }).fill('2027-03-06T10:00');
    await p.getByLabel('Minimum capacity', { exact: true }).fill('35');
    await p.getByLabel('Whiteboard', { exact: true }).check();
    await p.getByRole('button', { name: 'Search' }).click();
    await p.getByRole('heading', { name: 'Available rooms' }).waitFor();
    await p.getByText(hit.name).first().waitFor();
    t.eq(await p.getByText(busy.name).count(), 0, 'busy room hidden');
    await p.getByLabel('Minimum capacity', { exact: true }).fill('400');
    await p.getByRole('button', { name: 'Search' }).click();
    await p.getByText('No rooms available').first().waitFor();
  } },
];
