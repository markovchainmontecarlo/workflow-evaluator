export const scenarios = [
  { id: 'conflict', title: 'overlapping create is 409 with sorted conflicting ids', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const b = await t.book(room, '2027-03-02T10:30', '2027-03-02T11:30');
    const r = t.expect(await t.tryBook(room, '2027-03-02T09:30', '2027-03-02T11:00'), 409, 'BOOKING_CONFLICT');
    t.eq(r.conflictingBookingIds, [a.id, b.id].sort(), 'conflicting ids');
    const r2 = t.expect(await t.tryBook(room, '2027-03-02T08:00', '2027-03-02T12:00'), 409, 'BOOKING_CONFLICT');
    t.eq(r2.conflictingBookingIds, [a.id, b.id].sort(), 'enclosing conflict');
    const other = await t.room();
    await t.book(other, '2027-03-02T09:00', '2027-03-02T10:00');
  } },
  { id: 'adjacent', title: 'adjacent bookings are allowed', async run(t) {
    const room = await t.room();
    await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    await t.book(room, '2027-03-02T10:00', '2027-03-02T11:00');
    await t.book(room, '2027-03-02T08:00', '2027-03-02T09:00');
  } },
  { id: 'cancel', title: 'cancel is idempotent and frees the time', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const c1 = await t.cancel(a.id);
    t.eq(c1.status, 'cancelled', 'cancelled');
    const c2 = await t.cancel(a.id);
    t.eq(c2.status, 'cancelled', 'cancel again');
    const b = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    t.eq((await t.booking(a.id)).status, 'cancelled', 'still cancelled');
    t.expect(await t.post('/api/bookings/00000000-0000-4000-8000-000000000000/cancel', {}), 404, 'NOT_FOUND');
    t.ok(b.id !== a.id, 'new booking');
  } },
  { id: 'filter', title: 'list includes cancelled; status filter', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const b = await t.book(room, '2027-03-02T11:00', '2027-03-02T12:00');
    await t.cancel(a.id);
    const all = t.expect(await t.get(`/api/rooms/${room.id}/bookings`), 200);
    t.eq(all.map((x) => [x.id, x.status]), [[a.id, 'cancelled'], [b.id, 'confirmed']], 'all');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings?status=confirmed`), 200).map((x) => x.id), [b.id], 'confirmed');
    t.eq(t.expect(await t.get(`/api/rooms/${room.id}/bookings?status=cancelled`), 200).map((x) => x.id), [a.id], 'cancelled');
  } },
  { id: 'ui', ui: true, title: 'cancel button and conflict alert', async run(t) {
    const room = await t.room({ name: `Cancel Room ${t.uid()}` });
    const a = await t.book(room, '2027-03-04T09:00', '2027-03-04T10:00', { title: `Keep ${t.uid()}` });
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    const f = await t.scope('Book room');
    await f.getByLabel('Title', { exact: true }).fill(`Clash ${t.uid()}`);
    await f.getByLabel('Organizer', { exact: true }).fill('ui@example.test');
    await f.getByLabel('Start', { exact: true }).fill('2027-03-04T09:30');
    await f.getByLabel('End', { exact: true }).fill('2027-03-04T10:30');
    await p.getByRole('button', { name: 'Book room' }).click();
    await p.getByRole('alert').filter({ hasText: 'conflicts' }).first().waitFor();
    await p.getByRole('button', { name: `Cancel ${a.title}` }).click();
    await p.getByText(/\bCancelled\b/).first().waitFor();
    t.eq((await t.booking(a.id)).status, 'cancelled', 'cancelled via UI');
  } },
];
