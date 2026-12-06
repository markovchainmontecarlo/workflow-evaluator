// Shared scoring helpers. Scenarios receive a context `t` built here.
import assert from 'node:assert/strict';

export const NOW = '2027-03-01T08:00:00Z'; // Monday, ISO week 2027-W09
export const WEB_ORIGIN_HOST = '127.0.0.1';

/** '2027-03-02T09:00' -> '2027-03-02T09:00:00Z' (UTC). */
export const Z = (s) => (s.length === 16 ? `${s}:00Z` : /(Z|[+-]\d\d:\d\d)$/.test(s) ? s : `${s}Z`);

export class Fail extends Error {}

export function makeContext({ api, web, origin, restart, page, log, unique }) {
  let seq = 0;
  const uid = () => `${unique}-${++seq}`;
  async function call(method, path, body, headers = {}) {
    const h = { ...headers };
    if (method !== 'GET' && !('Origin' in h) && !('origin' in h)) h.Origin = origin;
    for (const k of Object.keys(h)) if (h[k] === null) delete h[k];
    if (body !== undefined) h['Content-Type'] = 'application/json';
    const res = await fetch(api + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await res.text();
    let json;
    try { json = text ? JSON.parse(text) : undefined; } catch { json = undefined; }
    return { status: res.status, body: json, text, headers: res.headers };
  }
  const t = {
    api, web, origin, page, log, uid,
    get: (p, h) => call('GET', p, undefined, h),
    post: (p, b, h) => call('POST', p, b ?? {}, h),
    patch: (p, b, h) => call('PATCH', p, b ?? {}, h),
    put: (p, b, h) => call('PUT', p, b ?? {}, h),
    del: (p, h) => call('DELETE', p, undefined, h),
    restart,
    ok(cond, msg) { if (!cond) throw new Fail(msg); },
    eq(actual, expected, msg) {
      try { assert.deepStrictEqual(actual, expected); } catch { throw new Fail(`${msg}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); }
    },
    /** Assert an HTTP status (and optional error code); returns body. */
    expect(res, status, code, msg = '') {
      if (res.status !== status || (code && res.body?.code !== code))
        throw new Fail(`${msg} expected ${status}${code ? ' ' + code : ''}, got ${res.status} ${res.text?.slice(0, 300)}`);
      return res.body;
    },
    /** Create a room; returns the room body. */
    async room(over = {}) {
      const body = { name: `Room ${uid()}`, capacity: 10, ...over };
      return t.expect(await t.post('/api/rooms', body), 201, undefined, `create room ${JSON.stringify(body)}`);
    },
    /** Create a booking; returns booking body (expects 201). */
    async book(room, start, end, over = {}, headers) {
      const body = { roomId: room.id ?? room, title: `Meeting ${uid()}`, organizer: `o${uid()}@example.test`, start: Z(start), end: Z(end), ...over };
      return t.expect(await t.post('/api/bookings', body, headers), 201, undefined, `create booking ${JSON.stringify(body)}`);
    },
    tryBook(room, start, end, over = {}, headers) {
      const body = { roomId: room.id ?? room, title: `Meeting ${uid()}`, organizer: `o${uid()}@example.test`, start: Z(start), end: Z(end), ...over };
      return t.post('/api/bookings', body, headers);
    },
    async booking(id) { return t.expect(await t.get(`/api/bookings/${id}`), 200, undefined, `get booking ${id}`); },
    async cancel(id, headers) { return t.expect(await t.post(`/api/bookings/${id}/cancel`, {}, headers), 200, undefined, `cancel ${id}`); },
    /** The form (or dialog) that contains the named button; falls back to the page. */
    async scope(buttonName) {
      const p = t.page;
      await p.getByRole('button', { name: buttonName, exact: true }).first().waitFor();
      for (const loc of [p.locator('form').filter({ has: p.getByRole('button', { name: buttonName, exact: true }) }),
        p.getByRole('dialog').filter({ has: p.getByRole('button', { name: buttonName, exact: true }) })]) {
        if ((await loc.count()) > 0) return loc.last();
      }
      return p.locator('body');
    },
    /** Poll until fn() returns truthy (UI effects reaching the API). */
    async until(fn, msg, ms = 10000) {
      const end = Date.now() + ms; let last;
      while (Date.now() < end) { try { last = await fn(); if (last) return last; } catch (e) { last = e; } await new Promise((r) => setTimeout(r, 250)); }
      throw new Fail(`${msg} (timed out; last ${JSON.stringify(last?.message ?? last)})`);
    },
    /** A select labelled `name`: exact label, or a combobox whose accessible name starts with `name` (wrapping labels include option text). */
    async select(scope, name) {
      const exact = scope.getByLabel(name, { exact: true });
      if (await exact.count()) return exact.first();
      return scope.getByRole('combobox', { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`) }).first();
    },
    /** A text area labelled `name`: exact label, or a textbox whose accessible name starts with `name` (wrapping labels include default text). */
    async textArea(scope, name) {
      const exact = scope.getByLabel(name, { exact: true });
      if (await exact.count()) return exact.first();
      return scope.getByRole('textbox', { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`) }).first();
    },
    sameInstant(a, b, msg) { t.ok(typeof a === 'string' && new Date(a).getTime() === new Date(b).getTime(), `${msg}: ${a} vs ${b}`); },
  };
  return t;
}

/** Run promises at the same time; returns settled responses. */
export async function burst(n, fn) {
  return Promise.all(Array.from({ length: n }, (_, i) => fn(i)));
}

/** Minimal iCalendar parser: unfolds lines, returns VEVENTs as arrays of {name, params, value}. */
export function parseIcs(text) {
  const lines = text.replace(/\r\n[ \t]/g, '').split('\r\n').filter((l) => l.length);
  const events = [];
  let cur = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { cur = []; continue; }
    if (line === 'END:VEVENT') { events.push(cur); cur = null; continue; }
    if (!cur) continue;
    const i = line.indexOf(':');
    const [name, ...params] = line.slice(0, i).split(';');
    cur.push({ name, params: Object.fromEntries(params.map((p) => p.split('='))), value: line.slice(i + 1) });
  }
  return { lines, events, prop: (ev, n) => ev.filter((p) => p.name === n) };
}
