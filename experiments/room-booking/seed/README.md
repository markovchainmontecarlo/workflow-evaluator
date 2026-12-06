# Starting application

Every contestant starts from the public [Application Foundation](https://github.com/markovchainmontecarlo/application-foundation) at revision `64dc5594520e86dd3256a14b6590be08c7b6a028` (MIT). No seed edits are applied: the contestant's first commit on its delivery branch is the first change.

## Prepare one contestant repository

Each attempt gets its own fresh private repository whose `main` is the pinned revision. Do not reuse a repository, branch or local checkout across attempts.

```sh
# Inputs chosen by the operator
ATTEMPT=goal-loop                    # candidate id
OWNER=<github-owner>                 # account that holds contestant repositories
WORK=<attempt-root>/$ATTEMPT         # fresh local directory for this attempt

git clone https://github.com/markovchainmontecarlo/application-foundation.git "$WORK/app"
git -C "$WORK/app" reset -q --hard 64dc5594520e86dd3256a14b6590be08c7b6a028   # main = the pinned revision
git -C "$WORK/app" remote remove origin
gh repo create "$OWNER/rb-$ATTEMPT" --private --source "$WORK/app" --remote origin --push
test "$(git -C "$WORK/app" ls-remote origin refs/heads/main | cut -f1)" = 64dc5594520e86dd3256a14b6590be08c7b6a028
```

Contestants run `npm ci` and the local services themselves, following the foundation's `README.md` and `AGENTS.md`. When attempts run concurrently on one host, follow the foundation's isolation rule (`AGENTS.md`: isolate ports, Compose project and service names, databases, volumes and evidence directories). The foundation's own Compose file and Playwright configuration use fixed ports, so concurrent attempts need either separate hosts or contestant-local changes; record whichever applies in the attempt's evidence.

## What the foundation provides

- Nx workspace with `apps/app-web` (React/Vite), `apps/app-api` (NestJS) and `apps/identity-api` (shared Better Auth identity service).
- PostgreSQL 18 and Mailpit through `compose.yaml`; Drizzle migrations for the product's own business database.
- `npm run verify` (API generation, lint, typecheck, Vitest, architecture tests, build) and `npm run test:e2e` (Playwright).
- An anonymous Hello world landing page and a protected `GET /api/profile`.

No Room Booking implementation, positive control or negative-control score exists for this seed. The historical controls describe a different seed.

See `NOTICE` for the license notice that accompanies any foundation-derived material in this experiment.
