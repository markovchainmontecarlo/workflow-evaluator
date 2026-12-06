# Brief changes from the historical brief

`L01-L12.md` starts from the historical brief (`history/2026-12-04-four-arm/original/brief/L01-L12.md`, SHA-256 `dd95ad7d…`) and changes only the lines that described the historical seed's runtime. Levels 1–12, every requirement ID, the combined rule orders, conventions C1–C3, C6 and C8 and the Delivery section are unchanged, so the frozen scenario definitions still apply.

| Line | Historical text (summary) | Current text (summary) | Reason |
| --- | --- | --- | --- |
| 3 | "a loginless room-booking web app (React/Vite web app, NestJS API, PostgreSQL)" | Names `apps/app-web` and `apps/app-api` on Application Foundation; Room Booking pages and endpoints are anonymous; the foundation's identity service, grants and protected `GET /api/profile` keep working | The foundation ships shared identity. Anonymous Room Booking keeps the frozen browser and API scenarios valid without sign-in while preserving the foundation's capabilities |
| 20 | "Prerequisites: the baseline shell." | The foundation's `app-web` and `app-api`; the Level 1 home screen replaces the Hello world landing page; contestants update `tests/app.spec.ts` for that replacement and keep its `/api/profile` 401 assertion | The foundation has no shell, and its landing-page test asserts that no buttons exist, which Level 1 necessarily changes |
| 167 | C4: required checks with `ROOM_BOOKING_NOW` unset | Adds that `npm run test:e2e` runs with the local services, identity migrations, `app` database and migrations described in the repository's `AGENTS.md` | The foundation's Playwright suite needs Compose services and built identity and application APIs |
| 168 | C5: "`npm run db:migrate` on an empty database must create the complete schema. Generated migrations are committed." | Names the product's own business database, `libs/app/api/src/infrastructure/schema.ts` and `libs/app/api/migrations` | The foundation's Drizzle owners |
| 170 | C7: `node dist/apps/reference-api/main.js`; `npx vite --config apps/reference-web/vite.config.mts` honoring `ROOM_BOOKING_WEB_PORT` and `ROOM_BOOKING_API_PORT` | `node dist/apps/app-api/main.js` with environment values taking precedence over `DOTENV_CONFIG_PATH`, health and Room Booking endpoints answering without the identity service; `npx vite --config apps/app-web/vite.config.mts` serving on `ROOM_BOOKING_WEB_PORT` (default 4400) and proxying to `ROOM_BOOKING_API_PORT` (default 4401) | The foundation's entry points. Its Vite configuration fixes ports 4400/4401; the scorer needs configurable ports to isolate a scoring run, and the defaults keep the foundation's documented addresses |

## Consequences

- The new brief has its own SHA-256 (recorded in `../experiment.json`). Historical results do not apply to it.
- Making the web ports configurable and replacing the landing page are part of Level 1 work for every contestant.
- `scoring/AUDIT.md` is the historical scorer audit, kept as context. Its line references point at the historical brief; the five listed assertions beyond the brief's literal wording still apply because the level text is unchanged.
