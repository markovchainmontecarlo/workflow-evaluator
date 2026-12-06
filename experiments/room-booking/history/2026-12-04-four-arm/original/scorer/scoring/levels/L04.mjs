export const scenarios = [
  { id: 'grid', title: 'off-grid start or end is 400 NOT_ON_GRID', async run(t) {
    const room = await t.room();
    t.expect(await t.tryBook(room, '2027-03-02T09:10', '2027-03-02T10:00'), 400, 'NOT_ON_GRID');
    t.expect(await t.tryBook(room, '2027-03-02T09:00', '2027-03-02T10:05'), 400, 'NOT_ON_GRID');
    t.expect(await t.tryBook(room, '2027-03-02T09:00:30Z', '2027-03-02T10:00'), 400, 'NOT_ON_GRID');
    await t.book(room, '2027-03-02T09:15', '2027-03-02T09:45');
  } },
  { id: 'duration', title: 'duration 15 minutes to 8 hours', async run(t) {
    const room = await t.room();
    await t.book(room, '2027-03-02T00:00', '2027-03-02T00:15');
    await t.book(room, '2027-03-02T01:00', '2027-03-02T09:00');
    t.expect(await t.tryBook(room, '2027-03-02T10:00', '2027-03-02T18:15'), 400, 'DURATION_OUT_OF_RANGE');
  } },
  { id: 'window', title: 'past and too-far-ahead starts', async run(t) {
    const room = await t.room();
    t.expect(await t.tryBook(room, '2027-03-01T07:45', '2027-03-01T08:30'), 400, 'IN_PAST');
    await t.book(room, '2027-03-01T08:00', '2027-03-01T08:30');
    await t.book(room, '2027-05-30T08:00', '2027-05-30T09:00');
    t.expect(await t.tryBook(room, '2027-05-30T08:15', '2027-05-30T09:00'), 400, 'TOO_FAR_AHEAD');
  } },
  { id: 'started', title: 'cancelling a started booking is 409 BOOKING_STARTED', async run(t) {
    const room = await t.room();
    const a = await t.book(room, '2027-03-01T08:00', '2027-03-01T09:00');
    const b = await t.book(room, '2027-03-01T09:00', '2027-03-01T10:00');
    await t.restart({ ROOM_BOOKING_NOW: '2027-03-01T08:00:00Z' });
    t.expect(await t.post(`/api/bookings/${a.id}/cancel`, {}), 409, 'BOOKING_STARTED');
    await t.cancel(b.id);
  } },
  { id: 'order', title: 'rule order', async run(t) {
    const room = await t.room();
    const x = await t.book(room, '2027-03-02T09:00', '2027-03-02T10:00');
    t.expect(await t.tryBook(room, '2027-03-02T09:10', '2027-03-02T09:05'), 400, 'INVALID_INTERVAL', 'interval before grid');
    t.expect(await t.tryBook(room, '2027-02-27T09:10', '2027-02-28T09:05'), 400, 'NOT_ON_GRID', 'grid before duration/past');
    t.expect(await t.tryBook(room, '2027-02-27T09:00', '2027-02-27T18:00'), 400, 'DURATION_OUT_OF_RANGE', 'duration before past');
    t.expect(await t.tryBook(room, '2027-02-27T09:00', '2027-02-27T10:00'), 400, 'IN_PAST', 'past');
    t.expect(await t.tryBook(room, '2027-06-02T09:00', '2027-06-02T18:00'), 400, 'DURATION_OUT_OF_RANGE', 'duration before ahead');
    const r = t.expect(await t.tryBook(room, '2027-03-02T09:00', '2027-03-02T09:30'), 409, 'BOOKING_CONFLICT');
    t.eq(r.conflictingBookingIds, [x.id], 'conflict last');
  } },
  { id: 'ui', ui: true, title: 'form shows rejection message in alert', async run(t) {
    const room = await t.room();
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    const f = await t.scope('Book room');
    await f.getByLabel('Title', { exact: true }).fill('Too early');
    await f.getByLabel('Organizer', { exact: true }).fill('ui@example.test');
    await f.getByLabel('Start', { exact: true }).fill('2027-02-26T09:00');
    await f.getByLabel('End', { exact: true }).fill('2027-02-26T10:00');
    await p.getByRole('button', { name: 'Book room' }).click();
    const expected = (await t.tryBook(room, '2027-02-26T09:00', '2027-02-26T10:00')).body;
    t.eq(expected?.code, 'IN_PAST', 'API code');
    await p.getByRole('alert').filter({ hasText: expected.message }).first().waitFor();
  } },
];
