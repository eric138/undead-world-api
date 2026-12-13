# Undead World — API

[![CI](https://github.com/eric138/undead-world-api/actions/workflows/ci.yml/badge.svg)](https://github.com/eric138/undead-world-api/actions/workflows/ci.yml)

The backend for **Undead World**, a text-based zombie-apocalypse MMORPG. Express 5 + socket.io over Neon Postgres (Knex), all ESM. Handles auth, JWT-bound realtime chat with moderation (flags/blocks/bans), and serves as the authoritative game server going forward (zones, paths, combat — see the [GDD](https://github.com/eric138/undead-world-docs)).

## Stack

- **Node 26 / Express 5** — ESM everywhere (`"type": "module"`)
- **socket.io** — JWT-authenticated realtime chat (anonymous sockets rejected at handshake)
- **Neon Postgres** via **Knex** (`pg` driver, pooled connection string)
- **jsonwebtoken + bcryptjs (cost 12)** — auth with timing-equalized login and per-route rate limits
- **helmet + express-rate-limit** — security headers, global (100/15min) + auth limiters (login 10/15min, register 20/hr)
- **jest 29.7.0** (pinned — 30.x is incompatible with Node 26 on this stack) + supertest + cross-env

## Structure

```
├── app.js            # builds/exports the Express app (dotenv imported FIRST)
├── index.js          # entry: listen + socket.io + chat retention sweeper
├── routes/           # auth, users, health, chat, blocks, admin
├── middleware/       # auth (signToken / requireAuth / requireAdmin)
├── socket/            # handshake auth, chat handler, connection registry
├── db/               # connection.js (named `db` export), migrations/, seeds/
└── knexfile.mjs       # root-level ESM knexfile (development + test envs)
```

## Getting started

```bash
git clone https://github.com/eric138/undead-world-api.git
cd undead-world-api
npm install
cp .env.example .env    # then fill it in (see below)
npx knex migrate:latest --knexfile knexfile.mjs
npm run dev
```

Smoke test once it's up: `curl.exe http://localhost:3000/health` (or `curl` outside PowerShell).

## Environment

`.env` is gitignored — never commit it. Required variables (see `.env.example`):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres pooled connection string (`sslmode=require&channel_binding=require`) |
| `JWT_SECRET` | Per-machine: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `ADMIN_UUIDS` | Comma-separated user UUIDs with admin rights (ban route) |

## Testing

```bash
npm test
```

Runs the 10-test auth suite against a real Postgres (Neon dev DB, or the CI service container). Tests use the reserved `__uw_*` name namespace, sweep `__uw_%` before/after, and carry 20s hook timeouts for Neon cold starts. Registering `__`-prefixed names is rejected outside `NODE_ENV=test` (fail-closed).

## CI

GitHub Actions (`ci.yml`): lint + a `postgres:16` service container with runner-local credentials — the migration chain runs from scratch on every push, then the full test suite. Hermetic; no cloud secrets in CI.

## Related

- [Client](https://github.com/eric138/undead-world-client) — React 19 + Vite + MUI 9 + Redux Toolkit
- [Docs](https://github.com/eric138/undead-world-docs) — the Game Design Document (single source of truth)
```