import { burst, Z } from '../lib.mjs';
export const scenarios = [
  { id: 'concurrent-create', title: '20 overlapping concurrent creates: exactly one succeeds', async run(t) {
    const room = await t.room();
    const res = await burst(20, (i) => t.tryBook(room, i % 2 ? '2027-03-03T10:00' : '2027-03-03T09:45', i % 3 ? '2027-03-03T10:15' : '2027-03-03T11:00'));
    t.eq(res.filter((r) => r.status === 201).length, 1, 'one created');
    t.ok(res.every((r) => r.status === 201 || (r.status === 409 && r.body?.code === 'BOOKING_CONFLICT')), `others conflict: ${res.map((r) => r.status).join(',')}`);
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings?status=confirmed`), 200).length, 1, 'stored');
  } },
  { id: 'concurrent-edit', title: 'concurrent same-version edits: exactly one succeeds', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-03T09:00', '2027-03-03T10:00');
    const res = await burst(10, (i) => t.patch(`/api/bookings/${a.id}`, { version: 1, title: `Edit ${i}` }));
    t.eq(res.filter((r) => r.status === 200).length, 1, 'one edit');
    t.ok(res.every((r) => r.status === 200 || (r.status === 409 && r.body?.code === 'VERSION_CONFLICT')), `others: ${res.map((r) => r.status).join(',')}`);
    t.eq((await t.booking(a.id)).version, 2, 'version 2');
  } },
  { id: 'concurrent-move', title: 'concurrent edits moving different bookings into one slot', async run(t) {
    const room = await t.room();
    const bs = [];
    for (let i = 0; i < 8; i++) bs.push(await t.book(room, `2027-03-04T${String(i + 1).padStart(2, '0')}:00`, `2027-03-04T${String(i + 1).padStart(2, '0')}:30`));
    const res = await burst(8, (i) => t.patch(`/api/bookings/${bs[i].id}`, { version: 1, start: Z('2027-03-04T12:00'), end: Z('2027-03-04T13:00') }));
    t.eq(res.filter((r) => r.status === 200).length, 1, 'one move');
    const list = t.expect(await t.get(`/api/rooms/${room.id}/bookings?status=confirmed`), 200);
    t.eq(list.filter((b) => b.start === '2027-03-04T12:00:00Z').length, 1, 'one in slot');
  } },
  { id: 'idempotent', title: 'Idempotency-Key replays and refuses reuse', async run(t) {
    const room = await t.room();
    const body = { roomId: room.id, title: 'Idem', organizer: 'idem@example.test', start: Z('2027-03-05T09:00'), end: Z('2027-03-05T10:00') };
    const key = `key-${t.uid()}`;
    const r1 = t.expect(await t.post('/api/bookings', body, { 'Idempotency-Key': key }), 201);
    const r2 = t.expect(await t.post('/api/bookings', body, { 'Idempotency-Key': key }), 201);
    t.eq(r2.id, r1.id, 'same id');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-01T20:00:00Z' });
    t.eq(t.expect(await t.post('/api/bookings', body, { 'Idempotency-Key': key }), 201).id, r1.id, 'same id after restart');
    t.expect(await t.post('/api/bookings', { ...body, title: 'Different' }, { 'Idempotency-Key': key }), 422, 'IDEMPOTENCY_KEY_REUSED');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).length, 1, 'one booking');
    t.expect(await t.post('/api/bookings', { ...body, start: Z('2027-03-05T11:00'), end: Z('2027-03-05T12:00') }, { 'Idempotency-Key': 'k'.repeat(201) }), 400, 'VALIDATION_FAILED');
    t.expect(await t.post('/api/bookings', { ...body, start: Z('2027-03-05T11:00'), end: Z('2027-03-05T12:00') }, { 'Idempotency-Key': `other-${t.uid()}` }), 201, undefined, 'new key new booking');
  } },
  { id: 'concurrent-retry', title: 'concurrent same-key retries create one booking', async run(t) {
    const room = await t.room();
    const body = { roomId: room.id, title: 'Retry', organizer: 'retry@example.test', start: Z('2027-03-05T13:00'), end: Z('2027-03-05T14:00') };
    const key = `burst-${t.uid()}`;
    const res = await burst(10, () => t.post('/api/bookings', body, { 'Idempotency-Key': key }));
    const ok = res.filter((r) => r.status === 201);
    t.ok(ok.length >= 1, `at least one success: ${res.map((r) => r.status).join(',')}`);
    t.eq(new Set(ok.map((r) => r.body.id)).size, 1, 'same id');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200).length, 1, 'one booking stored');
  } },
];
