# ClearPay — Setup

This should take ~10 minutes from a clean machine.

## Prerequisites

| Tool | Version | How to install |
|---|---|---|
| Node.js | 20.x or 22.x | https://nodejs.org or `nvm install 22` |
| pnpm | 9.x or 10.x | `corepack enable && corepack prepare pnpm@latest --activate` |
| PostgreSQL 16 | reachable at `DATABASE_URL` | Docker (recommended) or a host install |
| Git | any | system package manager |

A `.nvmrc` is included — `nvm use` if you have nvm.

## First run

```bash
# 1. Start Postgres — Docker is the easiest path:
docker run --name clearpay-postgres \
  -e POSTGRES_USER=clearpay \
  -e POSTGRES_PASSWORD=clearpay \
  -e POSTGRES_DB=clearpay \
  -p 5433:5432 \
  -d postgres:16
# (a host Postgres install works too — just match credentials and port to your .env)

# 2. Install workspace dependencies
pnpm install

# 3. Generate Prisma client and run migrations
pnpm db:generate
pnpm db:migrate

# 4. Seed the database (creates one EMPLOYEE and one APPROVER)
pnpm db:seed

# 5. Start API and web in parallel
pnpm dev
```

If you'd rather run the apps in containers as well, that's fine — there's no committed `docker-compose.yml`, so you're free to wire one up however you like.

That's it. You should see:

- API at **http://localhost:4000** (try `GET /api/health`)
- Web at **http://localhost:3000**

## Seeded credentials

After `pnpm db:seed`:

- Employee: `employee@clearpay.test` / `password123!`
- Approver: `approver@clearpay.test` / `password123!`

(You'll wire these up — the seed script in `packages/db/seed.ts` is a stub for you to flesh out.)

## Useful commands

```bash
pnpm dev                  # all apps in parallel (Turbo)
pnpm --filter api dev     # API only
pnpm --filter web dev     # web only

pnpm test                 # all Jest tests
pnpm --filter api test    # API tests only
pnpm test:e2e             # Playwright (must have dev servers running)

pnpm lint
pnpm typecheck
pnpm build

pnpm db:studio            # Prisma Studio at localhost:5555
pnpm db:migrate           # create + apply migrations
pnpm db:reset             # nuke and re-seed (destructive)
```

## Troubleshooting

**`pnpm install` fails on `prisma`**
Run `pnpm db:generate` after install — Prisma's postinstall sometimes needs a hint in workspaces.

**API can't connect to Postgres**
Confirm Postgres is running (`docker ps` if you're using Docker) and that `DATABASE_URL` in `.env` matches its credentials and port.

**Port already in use**
The API uses 4000, web uses 3000, and the suggested Docker command publishes Postgres on 5433 (intentionally not 5432, to avoid clashing with a host install). Adjust the `docker run` flags and your `.env` if needed.

**`react-router build` fails on a fresh checkout**
Make sure `pnpm db:generate` ran first — the web app imports types from `packages/db`.

## Environment variables

`.env.example` is checked in. Copy it:

```bash
cp .env.example .env
```

You should not need to change anything for local dev. **Do not commit a real `.env`** — `.gitignore` already excludes it.
