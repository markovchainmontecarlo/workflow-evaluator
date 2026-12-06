#!/usr/bin/env node
// Independent scorer for the Application Foundation-based Room Booking experiment. Usage:
//   node run.mjs --checkout <built checkout> --levels 1,2,3 --out <dir> --admin-url <postgresql://user:pass@host:port/postgres>
//                [--api-port 4471 --web-port 4470] [--no-ui]
// Adapted from the frozen historical scorer: only database provisioning, the API entry and the web entry changed.
// Requires: `npm ci` and `npm run build` already run in the checkout, and a PostgreSQL server reachable at
// --admin-url whose user may create databases (score-head.sh starts one in a scorer-owned Compose project).
// For each level it creates a fresh database on that server, runs `npm run db:migrate`, starts the built API with
// ROOM_BOOKING_NOW=2027-03-01T08:00:00Z, starts the Vite web server, runs that level's frozen scenarios and drops
// the database.
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { NOW, makeContext } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]] : a), []));
const checkout = args.checkout;
const out = args.out;
const levels = String(args.levels).split(',').map(Number);
const apiPort = Number(args['api-port'] ?? 4471);
const webPort = Number(args['web-port'] ?? 4470);
const withUi = !args['no-ui'];
const only = args.only ? String(args.only).split(',') : null;
mkdirSync(out, { recursive: true });
const origin = `http://127.0.0.1:${webPort}`;
const api = `http://127.0.0.1:${apiPort}`;

if (!args['admin-url']) throw new Error('--admin-url is required');
const adminUrl = new URL(args['admin-url']);
const { Client } = createRequire(join(checkout, 'package.json'))('pg');
const databases = [];
async function admin(sql) {
  const client = new Client({ connectionString: adminUrl.href });
  await client.connect();
  try { await client.query(sql); } finally { await client.end(); }
}
const databaseUrl = (db) => { const u = new URL(adminUrl.href); u.pathname = `/${db}`; return u.href; };

const children = new Set();
function startProc(cmd, argv, env, logName) {
  const p = spawn(cmd, argv, { cwd: checkout, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  const chunks = [];
  p.stdout.on('data', (d) => chunks.push(d));
  p.stderr.on('data', (d) => chunks.push(d));
  p.on('exit', () => writeFileSync(join(out, logName), Buffer.concat(chunks)));
  p.logName = logName; p.chunks = chunks;
  children.add(p);
  return p;
}
async function stopProc(p) {
  if (!p || p.exitCode !== null) return;
  const done = new Promise((r) => p.once('exit', r));
  try { process.kill(-p.pid, 'SIGTERM'); } catch {}
  const timer = setTimeout(() => { try { process.kill(-p.pid, 'SIGKILL'); } catch {} }, 5000);
  await done; clearTimeout(timer); children.delete(p);
}
async function waitFor(url, ms = 60000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { const r = await fetch(url); if (r.status < 500) return true; } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}
async function cleanup() {
  for (const p of children) { try { process.kill(-p.pid, 'SIGKILL'); } catch {} }
  for (const db of databases) { try { await admin(`DROP DATABASE IF EXISTS "${db}" WITH (FORCE)`); } catch {} }
}
process.on('SIGINT', () => { cleanup().finally(() => process.exit(130)); });

let playwright = null;
if (withUi) {
  try { playwright = createRequire(join(checkout, 'package.json'))('@playwright/test'); } catch (e) { console.error('playwright unavailable', e.message); }
}

const summary = { checkout, startedAt: new Date().toISOString(), now: NOW, levels: {} };
let webProc = null;
try {
  for (const level of levels) {
    const mod = await import(pathToFileURL(join(here, 'levels', `L${String(level).padStart(2, '0')}.mjs`)).href);
    const db = `rb_l${level}_${Date.now()}`;
    await admin(`CREATE DATABASE "${db}"`);
    databases.push(db);
    const DATABASE_URL = databaseUrl(db);
    const lvl = { scenarios: [] };
    summary.levels[level] = lvl;
    let migrate = { status: 0 };
    try { execFileSync('npm', ['run', 'db:migrate'], { cwd: checkout, env: { ...process.env, DATABASE_URL }, stdio: 'pipe' }); }
    catch (e) { migrate = { status: e.status, output: String(e.stdout) + String(e.stderr) }; }
    lvl.migrate = migrate.status;
    let apiProc = null;
    let restarts = 0;
    const startApi = async (env = {}) => {
      await stopProc(apiProc);
      // The foundation's example file supplies identity settings; explicit environment values take precedence.
      apiProc = startProc('node', ['dist/apps/app-api/main.js'], { DATABASE_URL, PORT: String(apiPort), WEB_ORIGIN: origin, ROOM_BOOKING_NOW: NOW, DOTENV_CONFIG_PATH: 'apps/app-api/.env.example', ...env }, `api-L${level}-${restarts++}.log`);
      if (!(await waitFor(`${api}/api/health`))) throw new Error('API did not start');
    };
    if (withUi && !webProc) {
      webProc = startProc('npx', ['vite', '--config', 'apps/app-web/vite.config.mts'],{ ROOM_BOOKING_WEB_PORT: String(webPort), ROOM_BOOKING_API_PORT: String(apiPort) }, 'web.log');
      if (!(await waitFor(origin))) console.error('web server did not start');
    }
    let browser = null;
    for (const sc of mod.scenarios) {
      if (only && !only.includes(sc.id)) continue;
      const rec = { id: sc.id, title: sc.title, ui: !!sc.ui };
      const t0 = Date.now();
      try {
        await startApi(sc.env ?? {});
        let page = null, context = null;
        if (sc.ui) {
          if (!playwright) throw new Error('UI scenario: Playwright unavailable in checkout');
          browser ??= await playwright.chromium.launch();
          context = await browser.newContext({ timezoneId: 'UTC', baseURL: origin });
          page = await context.newPage();
          page.setDefaultTimeout(10000);
          page.on('dialog', (d) => d.accept().catch(() => {}));
        }
        const t = makeContext({ api, web: origin, origin, page, log: (m) => (rec.log ??= []).push(m), unique: `${level}${sc.id}${Date.now() % 100000}`,
          restart: (env) => startApi({ ...(sc.env ?? {}), ...env }) });
        try { await sc.run(t); rec.pass = true; }
        finally {
          if (page && !rec.pass) { try { await page.screenshot({ path: join(out, `L${level}-${sc.id}.png`), fullPage: true }); } catch {} }
          if (context) await context.close();
        }
      } catch (e) {
        rec.pass = false; rec.error = String(e?.message ?? e).slice(0, 2000);
      }
      rec.ms = Date.now() - t0;
      lvl.scenarios.push(rec);
      console.log(`L${level} ${sc.id} ${rec.pass ? 'PASS' : 'FAIL'}${rec.error ? ' — ' + rec.error.slice(0, 240) : ''}`);
    }
    if (browser) await browser.close();
    await stopProc(apiProc);
    lvl.pass = lvl.migrate === 0 && lvl.scenarios.every((s) => s.pass);
  }
} finally {
  await stopProc(webProc);
  await cleanup();
  summary.finishedAt = new Date().toISOString();
  writeFileSync(join(out, 'scenarios.json'), JSON.stringify(summary, null, 2));
}
const allPass = Object.values(summary.levels).every((l) => l.pass);
console.log(Object.entries(summary.levels).map(([k, v]) => `L${k}:${v.pass ? 'pass' : 'FAIL'}(${v.scenarios.filter((s) => s.pass).length}/${v.scenarios.length})`).join(' '));
process.exit(allPass ? 0 : 1);
