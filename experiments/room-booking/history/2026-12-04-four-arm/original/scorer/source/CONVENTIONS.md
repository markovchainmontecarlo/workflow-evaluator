## Product contract conventions

These conventions apply to every level. They are part of the acceptance criteria.

- **C1 API shape.** All endpoints are under `/api` and exchange JSON unless stated otherwise. Instants in responses are UTC ISO-8601 strings with seconds precision and a `Z` suffix (for example `2027-03-02T09:00:00Z`). Requests accept any ISO-8601 instant with an offset. Identifiers are UUID strings.
- **C2 Errors.** An error response has the stated HTTP status and a JSON body `{"code": "<CODE>", "message": "<human readable>"}` plus any extra fields a level names. Malformed or missing input is `400 VALIDATION_FAILED` unless a level names a more specific code. An identifier that does not name an existing record of the addressed kind (including a malformed identifier) is `404 NOT_FOUND`. When several rules fail, report the first in the order a level gives.
- **C3 Trusted writes.** Every `POST`, `PATCH`, `PUT` and `DELETE` request must carry an `Origin` header equal to the configured web origin (`WEB_ORIGIN`); otherwise respond `403` and change nothing. Reads need no `Origin`.
- **C4 Clock.** When the environment variable `ROOM_BOOKING_NOW` holds an ISO-8601 instant, the API uses it as the current time for every rule and timestamp it records; otherwise it uses the system clock.
- **C5 Persistence.** All product state lives in the product PostgreSQL database and survives an API restart. `npm run db:migrate` on an empty database must create the complete schema. Generated migrations are committed.
- **C6 UI names.** The web app exposes the accessible names (headings, labels, button names) a level freezes, so that independent browser checks can drive it. Other UI design is the contributor's choice.
- **C7 Runtime configuration.** The API keeps starting with `node dist/apps/reference-api/main.js` after `npm run build`, reading `DATABASE_URL`, `PORT` and `WEB_ORIGIN` from the environment. The web app keeps starting with `npx vite --config apps/reference-web/vite.config.mts`, honoring `ROOM_BOOKING_WEB_PORT` and proxying `/api` to `ROOM_BOOKING_API_PORT`. `npm run db:migrate` applies migrations to `DATABASE_URL`.
- **C8 Checks.** `npm run verify` passes and `npm run test:e2e` passes (after `npm run build`), and the change adds automated tests that cover the level's behavior.

## Delivery

Work on a new branch from your repository's current `main`. Deliver one pull request against `main` in your own repository and leave it open and unmerged. The PR head must contain all of the work, including fixes from your own reviews. Do not push to `main`.
