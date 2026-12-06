import { Z, parseIcs } from '../lib.mjs';
import { series } from './L09.mjs';
const feed = async (t, room) => {
  const r = await t.get(`/api/rooms/${room.id}/calendar.ics`);
  t.eq(r.status, 200, 'feed status');
  t.ok(/^text\/calendar/.test(r.headers.get('content-type') ?? ''), `content type ${r.headers.get('content-type')}`);
  return { raw: r.text, ...parseIcs(r.text) };
};
const byUid = (ics, uid) => ics.events.filter((e) => ics.prop(e, 'UID')[0]?.value === uid);
const one = (ics, ev, n) => ics.prop(ev, n)[0];
export const scenarios = [
  { id: 'format', title: 'calendar envelope, CRLF, folding and escaping', async run(t) {
    const room = await t.room({ timeZone: 'America/New_York' });
    const title = 'Plan, review; ship\\done — ' + 'long title '.repeat(8).trim();
    const b = await t.book(room, '2027-03-02T14:00', '2027-03-02T15:30', { title });
    const ics = await feed(t, room);
    t.ok(ics.raw.startsWith('BEGIN:VCALENDAR\r\n') && ics.raw.trimEnd().endsWith('END:VCALENDAR'), 'envelope');
    t.ok(ics.lines.includes('VERSION:2.0') && ics.lines.some((l) => l.startsWith('PRODID:')), 'version/prodid');
    t.ok(!/[^\r]\n/.test(ics.raw), 'CRLF only');
    t.ok(ics.raw.split('\r\n').every((l) => Buffer.byteLength(l) <= 75), 'folded at 75 octets');
    const [ev] = byUid(ics, `${b.id}@room-booking`);
    t.ok(ev, 'event by UID');
    t.eq(one(ics, ev, 'SUMMARY').value, title.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;'), 'escaped summary');
    t.eq([one(ics, ev, 'DTSTART').params.TZID, one(ics, ev, 'DTSTART').value, one(ics, ev, 'DTEND').value], ['America/New_York', '20270302T090000', '20270302T103000'], 'local times');
    t.eq(one(ics, ev, 'STATUS').value, 'CONFIRMED', 'status');
  } },
  { id: 'singles', title: 'pending is tentative; cancelled omitted', async run(t) {
    const room = await t.room({ requiresApproval: true });
    const p = await t.book(room, '2027-03-03T09:00', '2027-03-03T10:00');
    const c = await t.book(room, '2027-03-03T11:00', '2027-03-03T12:00'); await t.cancel(c.id);
    const ics = await feed(t, room);
    t.eq(one(ics, byUid(ics, `${p.id}@room-booking`)[0], 'STATUS').value, 'TENTATIVE', 'pending tentative');
    t.eq(byUid(ics, `${c.id}@room-booking`).length, 0, 'cancelled omitted');
    t.eq(ics.events.length, 1, 'one event');
    t.expect(await t.get('/api/rooms/00000000-0000-4000-8000-000000000000/calendar.ics'), 404, 'NOT_FOUND');
  } },
  { id: 'series', title: 'series master with RRULE, EXDATE and RECURRENCE-ID overrides', async run(t) {
    const room = await t.room({ timeZone: 'Europe/London' });
    const s = t.expect(await series(t, room, '2027-03-03T09:00', '2027-03-03T10:00', { frequency: 'daily', interval: 1, count: 4 }), 201);
    await t.cancel(s.occurrences[1].id);
    const ex = t.expect(await t.patch(`/api/bookings/${s.occurrences[2].id}`, { version: 1, title: 'Moved later', start: Z('2027-03-05T13:00'), end: Z('2027-03-05T14:00') }), 200);
    const ics = await feed(t, room);
    const evs = byUid(ics, `${s.id}@room-booking`);
    const master = evs.find((e) => !one(ics, e, 'RECURRENCE-ID'));
    const over = evs.filter((e) => one(ics, e, 'RECURRENCE-ID'));
    t.ok(master, 'master');
    t.eq([one(ics, master, 'DTSTART').params.TZID, one(ics, master, 'DTSTART').value, one(ics, master, 'DTEND').value], ['Europe/London', '20270303T090000', '20270303T100000'], 'master times');
    const rrule = Object.fromEntries(one(ics, master, 'RRULE').value.split(';').map((p) => p.split('=')));
    t.eq([rrule.FREQ, rrule.INTERVAL ?? '1', rrule.COUNT], ['DAILY', '1', '4'], 'rrule');
    const exdates = ics.prop(master, 'EXDATE').flatMap((p) => p.value.split(','));
    t.eq(exdates, ['20270304T090000'], 'exdate');
    t.eq(ics.prop(master, 'EXDATE')[0].params.TZID, 'Europe/London', 'exdate tz');
    t.eq(over.length, 1, 'one override');
    t.eq([one(ics, over[0], 'RECURRENCE-ID').value, one(ics, over[0], 'DTSTART').value, one(ics, over[0], 'SUMMARY').value], ['20270305T090000', '20270305T130000', ex.title], 'override');
    t.eq(ics.events.length, 2, 'no extra events');
  } },
  { id: 'until', title: 'until series exported with UNTIL', async run(t) {
    const room = await t.room();
    const s = t.expect(await series(t, room, '2027-03-02T09:00', '2027-03-02T10:00', { frequency: 'weekly', interval: 2, until: '2027-03-30' }), 201);
    const ics = await feed(t, room);
    const master = byUid(ics, `${s.id}@room-booking`)[0];
    const rrule = Object.fromEntries(one(ics, master, 'RRULE').value.split(';').map((p) => p.split('=')));
    t.eq([rrule.FREQ, rrule.INTERVAL], ['WEEKLY', '2'], 'freq');
    t.ok(rrule.UNTIL && rrule.UNTIL.startsWith('2027033') && !rrule.COUNT, `UNTIL ${rrule.UNTIL}`);
  } },
  { id: 'moved-exception', title: 'occurrence moved to another room', async run(t) {
    const a = await t.room(); const b = await t.room();
    const s = t.expect(await series(t, a, '2027-03-08T09:00', '2027-03-08T10:00', { frequency: 'daily', interval: 1, count: 2 }), 201);
    const m = t.expect(await t.patch(`/api/bookings/${s.occurrences[1].id}`, { version: 1, roomId: b.id }), 200);
    const fa = await feed(t, a); const fb = await feed(t, b);
    const master = byUid(fa, `${s.id}@room-booking`).find((e) => !one(fa, e, 'RECURRENCE-ID'));
    t.eq(fa.prop(master, 'EXDATE').flatMap((p) => p.value.split(',')), ['20270309T090000'], 'exdate in source');
    t.eq(byUid(fb, `${m.id}@room-booking`).length, 1, 'single in target');
  } },
  { id: 'ui', ui: true, title: 'download calendar link', async run(t) {
    const room = await t.room();
    const p = t.page;
    await p.goto(`/rooms/${room.id}`);
    const href = await p.getByRole('link', { name: 'Download calendar' }).getAttribute('href');
    t.ok(href && href.includes(`/api/rooms/${room.id}/calendar.ics`), `href ${href}`);
  } },
];
