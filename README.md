# Smart Finance Dashboard

A personal finance tracker: log income and expenses, set category budgets,
automate recurring transactions (rent, salary, subscriptions), and see your
spending broken down with charts and plain-language insights. Export your
data as a PDF report or CSV at any time.

This was upgraded from a single-user, browser-only demo (localStorage,
fake login) into a real client/server application with multi-user
accounts, a persistent database, and a secured API.

---

## Architecture

```
smart-finance-dashboard/
├── backend/                 Node.js + Express + SQLite API
│   ├── server.js            App entrypoint, security middleware
│   ├── src/
│   │   ├── db/               schema.sql, connection, seed script
│   │   ├── middleware/        auth (JWT), validation, error handling
│   │   ├── routes/            auth, transactions, budgets, recurring
│   │   └── services/          recurring-transaction scheduler logic
│   └── data/                  finance.db (SQLite file, gitignored)
│
└── frontend/                 Static HTML/CSS/vanilla JS (no build step)
    ├── index.html             Dashboard (Overview / Transactions / Budgets / Recurring)
    ├── login.html / register.html
    ├── style.css              Design system (dark + light themes)
    ├── js/
    │   ├── api.js             fetch wrapper, session storage, error handling
    │   ├── ui.js               toasts, confirm dialogs, formatters
    │   ├── app.js               dashboard logic
    │   └── login.js / register.js
    └── service-worker.js       offline app-shell caching (PWA)
```

**Why this stack:** the original project was vanilla HTML/CSS/JS with no
backend. Rather than introducing a heavy framework, the frontend stays
framework-free (still genuinely simple to read and deploy), and the new
backend is Express + `better-sqlite3` — a single-file database with zero
external services to provision, which fits a portfolio project that
should be trivial for anyone to clone and run.

---

## Running it locally

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env       # then edit JWT_SECRET (see below)
npm run seed                # optional: creates a demo account with sample data
npm start                   # http://localhost:4000
```

Generate a real secret instead of the placeholder:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the output into `JWT_SECRET` in `.env`. The server refuses to start
if this is left as the placeholder value.

### 2. Frontend

The frontend is static files — serve them with anything. For local dev:

```bash
cd frontend
python3 -m http.server 5500     # or: npx serve .
```

Open `http://localhost:5500/login.html`.

`frontend/js/config.js` points the UI at `http://localhost:4000/api` when
running on localhost, and at `<same-origin>/api` otherwise (for when you
deploy both behind one domain/reverse proxy). Edit that file if your setup
differs.

Once the backend is running, verify it is healthy:

```bash
curl http://localhost:4000/api/health
```

A successful response contains `"status":"ok"` and a server timestamp.

### 3. Log in

Either register a new account, or — if you ran `npm run seed` — use the
demo account:

```
demo@smartfinance.app / demo1234
```

---

## Environment variables (`backend/.env`)

| Variable | Purpose | Required |
|---|---|---|
| `PORT` | API port | No (default 4000) |
| `NODE_ENV` | `development` or `production` | No |
| `JWT_SECRET` | Signs auth tokens — must be a long random string | **Yes** |
| `JWT_EXPIRES_IN` | Session length, e.g. `7d` | No (default `7d`) |
| `CORS_ORIGIN` | Comma-separated allowed origins for the frontend | **Yes** in production |
| `DB_PATH` | SQLite file location | No (default `./data/finance.db`) |
| `AUTH_RATE_LIMIT_MAX` | Login/register attempts per 15 min per IP | No (default 10) |
| `API_RATE_LIMIT_MAX` | General API requests per 15 min per IP | No (default 300) |

No secrets are hardcoded anywhere in the codebase — `.env` is gitignored,
and `.env.example` documents every variable without real values.

---

## API overview

All routes below are prefixed with `/api`. Authentication routes issue a JWT;
all transaction, budget, and recurring-transaction routes require a bearer
token and scope data to the authenticated user.

| Area | Routes |
|---|---|
| Health | `GET /health` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Transactions | `GET /transactions`, `GET /transactions/summary`, `POST /transactions`, `PUT /transactions/:id`, `DELETE /transactions/:id` |
| Budgets | `GET /budgets`, `POST /budgets`, `DELETE /budgets/:id` |
| Recurring transactions | `GET /recurring`, `POST /recurring`, `PATCH /recurring/:id/toggle`, `DELETE /recurring/:id` |

The transaction collection supports `page`, `pageSize`, `q`, `sort`,
`order`, `type`, `category`, `from`, and `to` query parameters.

---

## Database

SQLite via `better-sqlite3`, one file (`backend/data/finance.db`). The
schema (`backend/src/db/schema.sql`) is applied automatically and
idempotently on every server start — no separate migration step is
needed for this project's scale. Tables:

- **users** — name, email (unique), bcrypt password hash
- **transactions** — belongs to a user; description, amount, type
  (income/expense), category, date, optional notes; indexed by
  user+date and user+category for fast filtering
- **budgets** — one monthly limit per user+category (upsert on conflict)
- **recurring_transactions** — templates that auto-generate real
  transactions on their scheduled day each month

All foreign keys cascade on user deletion, so removing a user cleans up
their data automatically.

---

## What was added

### Multi-user accounts & real auth
The original app had a single hardcoded login with data in `localStorage`
— anyone using the same browser saw the same data, and it vanished if
storage was cleared. Now: proper registration, bcrypt-hashed passwords
(cost factor 12), JWT sessions, and every API route scoped to
`req.user.id` so users can only ever see or modify their own data.

### Persistent backend + database
All CRUD now goes through a real API backed by SQLite instead of
client-side `localStorage`. This is what makes multi-device access,
real security, and server-side validation possible at all.

### Recurring transactions
New feature. Rent, salary, subscriptions — set it once, and the backend
automatically logs a new transaction on the scheduled day each month
(catch-up logic handles the case where the user hasn't opened the app
in a while, generating any missed months on next login).

### Budgets with progress tracking
New feature. Set a monthly limit per category; the dashboard shows a
progress bar and a status pill (on track / near limit / over budget)
computed from real spending for the current month.

### Search, filter, sort, pagination
The original app rendered every transaction in one unbounded list. The
API now supports paginated, searchable, filterable, sortable queries,
and the UI exposes all of it via a toolbar. Transaction history can also
be narrowed to an inclusive start and end date; clear filters to return
to the full list.

### Duplicate transactions
Repeat income or expenses quickly from the transaction history. The
duplicate action pre-fills the entry form, clears the original record ID,
and defaults the date to today so the copy can be reviewed or changed
before it is added.

### Smart Insight engine (kept, adapted)
The original's rule-based spending insights are preserved but now run
against server-aggregated totals instead of a client-side array scan.
The overview also compares this month's expenses with the previous
calendar month using the same monthly totals.

### CSV export (new) + PDF report (kept)
CSV export follows the current transaction search, date range, type,
category, and sort settings; PDF reports continue to include the full
transaction history.

### Modern, responsive, accessible UI
New design system (see `frontend/style.css`): sidebar navigation,
ledger-style transaction rows, stat cards, budget bars, dark/light
themes, toasts, confirm-before-delete modals for destructive actions,
loading/empty states, and visible focus outlines for keyboard
navigation. Fully responsive down to a 360px mobile viewport with a
collapsible drawer nav.

### Security hardening
- Passwords hashed with bcrypt, never stored or logged in plaintext
- JWT-based auth on every protected route
- `helmet` for standard security headers
- CORS locked to an explicit origin allowlist (env-configured)
- Rate limiting: tighter on auth endpoints (brute-force protection),
  looser on general API use
- Input validation (`express-validator`) on every write endpoint, with
  field-level error messages returned to the UI
- Centralized error handler that logs full detail server-side but never
  leaks stack traces or internals to the client
- No secrets in source control — everything sensitive is env-driven

### Resilience
Chart rendering (third-party CDN) is isolated so that if it fails to
load — blocked network, ad-blocker, offline — the rest of the dashboard
(stats, insights, transaction list, everything) still works; the chart
card just shows a small explanatory note instead of a blank error state.

---

## Known limitations / recommended next steps

- **Single SQLite file**: fine for a personal project or small team;
  for real multi-tenant scale, swap `better-sqlite3` for Postgres (the
  query layer is plain SQL, so the migration surface is small).
- **No password reset flow** — would need an email provider (e.g.
  Resend, SES) to send reset links; out of scope without a mail service.
- **No refresh tokens** — sessions are single JWTs with a 7-day expiry;
  a refresh-token rotation scheme would allow shorter-lived access
  tokens without forcing frequent re-logins.
- **No automated test suite** — the app was verified manually (API
  integration tests via curl, UI flows via Playwright) during this
  upgrade; adding Jest/Supertest for the API and Playwright tests for
  the UI would be the next investment for long-term maintainability.
- **No CI/CD config** — add a GitHub Actions workflow to run lint/tests
  on push before deploying.
- **Multi-currency / recurring weekly or yearly rules** would be
  natural follow-ups if the audience needs them.

---

## Deploying

- **Backend**: any Node host (Render, Railway, Fly.io, a VPS). Set the
  env vars above; mount a persistent volume for `data/` since SQLite is
  file-based.
- **Frontend**: any static host (Netlify, Vercel, GitHub Pages, S3+CDN).
  Update `frontend/js/config.js` to point at your deployed backend URL,
  or serve both behind one reverse-proxied domain so the default
  same-origin `/api` path just works.
