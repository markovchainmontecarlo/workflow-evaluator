export const scenarios = [
  { id: 'versions', title: 'version starts at 1 and increments on edit and cancel', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    t.eq(a.version, 1, 'initial');
    const e = t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, title: 'Renamed' }), 200);
    t.eq([e.title, e.version, e.start, e.end], ['Renamed', 2, a.start, a.end], 'edited');
    const c = await t.cancel(a.id);
    t.eq(c.version, 3, 'cancel increments');
    const c2 = await t.cancel(a.id);
    t.eq(c2.version, 3, 'repeat cancel does not increment');
  } },
  { id: 'edit-rules', title: 'edit applies create rules and ignores itself for conflicts', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    const b = await t.book(room, '2027-03-02T11:00', '2027-03-02T12:00');
    const moved = t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, start: '2027-03-02T09:30:00Z', end: '2027-03-02T10:30:00Z' }), 200);
    t.eq([moved.start, moved.end, moved.version], ['2027-03-02T09:30:00Z', '2027-03-02T10:30:00Z', 2], 'shifted overlapping itself');
    const r = t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 2, end: '2027-03-02T11:30:00Z' }), 409, 'BOOKING_CONFLICT');
    t.eq(r.conflictingBookingIds, [b.id], 'conflict ids');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 2, end: '2027-03-02T09:30:00Z' }), 400, 'INVALID_INTERVAL');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 2, end: '2027-03-02T10:40:00Z' }), 400, 'NOT_ON_GRID');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 2, start: '2027-02-28T09:30:00Z', end: '2027-02-28T10:30:00Z' }), 400, 'IN_PAST');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 2, title: '' }), 400, 'VALIDATION_FAILED');
    t.eq((await t.booking(a.id)).version, 2, 'failed edits change nothing');
  } },
  { id: 'stale', title: 'stale version is 409 VERSION_CONFLICT with currentVersion', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, title: 'One' }), 200);
    const r = t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, title: 'Two' }), 409, 'VERSION_CONFLICT');
    t.eq(r.currentVersion, 2, 'currentVersion');
    t.eq((await t.booking(a.id)).title, 'One', 'unchanged');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { title: 'No version' }), 400, 'VALIDATION_FAILED');
    t.expect(await t.patch('/api/bookings/00000000-0000-4000-8000-000000000000', { version: 1, title: 'x' }), 404, 'NOT_FOUND');
  } },
  { id: 'limits', title: 'cancelled and started bookings cannot be edited; rule order', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    await t.cancel(a.id);
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 1, title: 'x' }), 409, 'VERSION_CONFLICT', 'version before cancelled');
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 2, end: '2027-03-02T08:00:00Z' }), 409, 'BOOKING_CANCELLED');
    const s = await t.book(room, '2027-03-01T08:00', '2027-03-01T09:00');
    t.expect(await t.patch(`/api/bookings/${s.id}`, { version: 1, title: 'late' }), 409, 'BOOKING_STARTED');
  } },
  { id: 'ui', ui: true, title: 'edit form saves and reports version conflicts', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-08T09:00', '2027-03-08T10:00', { title: `Edit me ${t.uid()}` });
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    await p.getByRole('button', { name: `Edit ${a.title}` }).click();
    const newTitle = `Edited ${t.uid()}`;
    await (await t.scope('Save changes')).getByLabel('Title', { exact: true }).fill(newTitle);
    await p.getByRole('button', { name: 'Save changes' }).click();
    await p.getByText(newTitle).first().waitFor();
    t.eq((await t.booking(a.id)).title, newTitle, 'saved');
    await p.getByRole('button', { name: `Edit ${newTitle}` }).click();
    t.expect(await t.patch(`/api/bookings/${a.id}`, { version: 2, title: `Elsewhere ${t.uid()}` }), 200, undefined, 'concurrent edit');
    await (await t.scope('Save changes')).getByLabel('Title', { exact: true }).fill(`Mine ${t.uid()}`);
    await p.getByRole('button', { name: 'Save changes' }).click();
    await p.getByRole('alert').filter({ hasText: 'changed by someone else' }).first().waitFor();
  } },
];
