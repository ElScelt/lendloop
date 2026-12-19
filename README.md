# LendLoop

**Borrow it from next door.** A neighborhood board where people list tools they can spare, ask to
borrow them for a date range, and get automatic notifications and overdue reminders from n8n.

![Browse tools](docs/screenshots/browse.png)

| Landing page                             | Borrow dialog                                 | Admin                                | Incoming requests on a phone                      |
| ---------------------------------------- | --------------------------------------------- | ------------------------------------ | ------------------------------------------------- |
| ![Landing](docs/screenshots/landing.png) | ![Borrow](docs/screenshots/borrow-dialog.png) | ![Admin](docs/screenshots/admin.png) | ![Incoming](docs/screenshots/incoming-mobile.png) |

The illustrated catalogue uses a local drawing and matching tool icons. The screenshots use
synthetic data. See the [before and after gallery](docs/design-audits/2026-12-19-full-app/gallery.md),
[design audit](docs/design-audits/2026-12-19-full-app/report.md) and [design decisions](docs/DECISIONS.md).

## What it does

- **Public page:** name, tagline, how it works, and the tools free today (name and category only,
  no owner details), read from Convex. Sign in with Clerk.
- **Signed in:** list a tool (name, category, condition, description), browse all tools with
  today's availability and a category filter, ask to borrow for a date range, approve or decline
  requests for your tools, cancel your own request, and mark a loan returned.
- **Views:** Browse, My listings, My requests, Incoming requests, and Admin for admins.
- **Roles, enforced in Convex functions:** admins can remove any listing, see all loans and mark a
  lender as Trusted. Users can edit and remove only their own listings and act only on their own
  tools or their own requests.
- **n8n:** a signed event on every new request and status change (workflow 1), a daily overdue
  reminder run that writes its result back to Convex (workflow 2), and an error workflow (3).
- **Bonus:** each loan shows its automation activity ("Notified today", "Reminder sent 2 days ago",
  or "Notification could not be sent").

## Tech stack

TypeScript, Next.js 16 (App Router), Clerk, Convex, n8n, CSS Modules with Base UI primitives,
lucide-react icons, Vitest with convex-test.

## Architecture

```mermaid
flowchart LR
  Browser["Next.js app (browser)"] -- "queries & mutations + Clerk token" --> Convex
  Browser -- "sign in" --> Clerk
  Convex -- "verifies token issuer" --> Clerk
  Convex -- "signed loan event (HMAC)" --> W1["n8n: 1 Borrow request notifications"]
  W2["n8n: 2 Daily overdue reminders"] -- "signed POST /n8n/overdue-loans" --> Convex
  W2 -- "signed POST /n8n/reminders (idempotent)" --> Convex
  W1 & W2 -. "on failure" .-> W3["n8n: 3 Error handler"]
```

- **Convex is the backend.** Every public function checks the caller first (`requireUser`,
  `requireAdmin`, ownership checks), then calls plain TypeScript rules in `convex/model/`.
  The wrappers in `convex/*.ts` stay thin, so the rules are easy to test and to read.
- **The browser never decides permissions.** The UI hides buttons people can't use, but the
  server checks again. Identity always comes from the verified Clerk token, never from arguments.
- **One loan row** goes `requested` → `approved` / `declined` / `cancelled`, and `approved` →
  `returned`. All allowed moves are in one map (`convex/model/loanRules.ts`). "Overdue" is computed
  (approved, return date passed), so it can never be out of date.

```
src/
  app/            routes: landing page, and (app)/ for signed-in pages
  client/         browser code: components (ui/ primitives, tools/, loans/), hooks, providers
  server/         server-only Next.js code (page protection)
  lib/            shared pure helpers: dates, loan status rules for the UI, constants
  proxy.ts        Clerk middleware (Next.js 16 name)
convex/
  schema.ts       all tables and indexes
  tools.ts loans.ts users.ts admin.ts   public API (thin wrappers)
  http.ts         endpoints for n8n      notifications.ts  delivery to n8n with retries
  model/          business rules, auth helpers, webhook signing
  tests/          backend tests
n8n/workflows/    exported workflow JSON (no secrets)
docs/             DECISIONS.md, PRODUCTION.md, screenshots
```

## Run it locally

You need Node.js 20.9+ (24 recommended), Docker, and free accounts on Clerk and Convex.

1. **Install:** `npm install`
2. **Clerk:** create an application at [dashboard.clerk.com](https://dashboard.clerk.com). Then:
   - Copy the API keys into `.env.local` (start from `.env.example`).
   - Activate the Convex integration at <https://dashboard.clerk.com/apps/setup/convex> and copy
     the **Frontend API URL** (looks like `https://verb-noun-00.clerk.accounts.dev`).
   - So the app can greet people by first name: Clerk dashboard → Sessions → Customize session
     token, add `{ "given_name": "{{user.first_name}}" }`. Without it, everyone shows as "Neighbor".
3. **Convex:** run `npx convex dev --once`. It asks you to log in, creates a dev deployment and
   writes `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL` into `.env.local`. The first push stops
   with "Missing environment variable CLERK_JWT_ISSUER_DOMAIN"; that is expected. Set the
   environment (two long random secrets, for example from `openssl rand -hex 32`):
   ```bash
   npx convex env set CLERK_JWT_ISSUER_DOMAIN https://verb-noun-00.clerk.accounts.dev
   npx convex env set N8N_WEBHOOK_SECRET <secret A>
   npx convex env set CONVEX_WEBHOOK_SECRET <secret B>
   npx convex env set N8N_WEBHOOK_URL https://<your-tunnel>/webhook/lendloop-loan-events
   ```
4. **Start the app:** `npm run dev` (runs Convex and Next.js together), open <http://localhost:3000>.
5. **Demo data (optional):** `npx convex run seed:demo` adds three neighbors and six tools.
6. **Make yourself admin:** sign in once, find your row in the Convex dashboard (Data → users),
   copy its `_id`, then `npx convex run users:setRole '{"userId":"<_id>","role":"admin"}'`.
   Roles can only change from the server, never from the browser.

### n8n

1. `cp n8n/.env.example n8n/.env` and fill it in: the same `N8N_WEBHOOK_SECRET` and
   `CONVEX_WEBHOOK_SECRET` as in Convex, and `CONVEX_SITE_URL` (your deployment URL ending in
   `.convex.site`, under Settings → URL & Deploy Key → HTTP Actions URL).
2. `docker compose up -d n8n`, then open <http://localhost:5678> and create the owner account.
3. Import and publish the three workflows (publishing is n8n 2's word for activating):
   ```bash
   docker compose exec n8n n8n import:workflow --separate --input=/workflows
   docker compose exec n8n n8n publish:workflow --id=LLerrorHandler01
   docker compose exec n8n n8n publish:workflow --id=LLloanEvents0001
   docker compose exec n8n n8n publish:workflow --id=LLoverdueRemind1
   docker compose restart n8n
   ```
   Or in the editor: Import from file, then Publish. The error handler must be published too,
   or n8n can't run it.
4. **Let Convex reach n8n.** Your Convex dev deployment runs in the cloud, so it can't call
   `localhost`. Open a tunnel, for example `npx cloudflared tunnel --url http://localhost:5678`,
   and put its URL in Convex (`N8N_WEBHOOK_URL`, step 3 above) and in `n8n/.env` (`WEBHOOK_URL`).
   With [n8n Cloud](https://n8n.io/cloud) instead, use its webhook URL and set the same variables
   there.
5. Watch the mock messages: `docker compose logs -f n8n`.

## Environment variables

| Variable                                                | Where                 | What it is for                                         |
| ------------------------------------------------------- | --------------------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_CONVEX_URL`, `CONVEX_DEPLOYMENT`           | `.env.local`          | Written by `npx convex dev`.                           |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | `.env.local`          | Clerk keys.                                            |
| `CLERK_JWT_ISSUER_DOMAIN`                               | Convex                | Convex trusts only tokens from this Clerk issuer.      |
| `N8N_WEBHOOK_URL`                                       | Convex                | Where loan events go.                                  |
| `N8N_WEBHOOK_SECRET`                                    | Convex and `n8n/.env` | Signs Convex → n8n events.                             |
| `CONVEX_WEBHOOK_SECRET`                                 | Convex and `n8n/.env` | Signs n8n → Convex calls.                              |
| `CONVEX_SITE_URL`, `WEBHOOK_URL`, `GENERIC_TIMEZONE`    | `n8n/.env`            | Convex HTTP URL, n8n's public URL, reminder time zone. |

Each file has a commented `.example`. Real values never go in git (`.gitignore` blocks `.env*`).

## Security decisions

- **Authorization in Convex functions, not the UI.** Tests cover owner vs other user vs admin for
  every change (`convex/tests/`). Admin-only functions start with `requireAdmin`. Role changes are
  internal functions, so no browser call can make someone an admin.
- **Signed webhooks in both directions** (OWASP Webhook Security Cheat Sheet): HMAC-SHA256 over
  `<timestamp>.<raw body>` in `x-lendloop-signature`, one secret per direction, verified on the raw
  bytes before parsing, compared in constant time, and refused when older than 5 minutes (replay
  protection). Convex endpoints also accept only POST, cap the body at 64 KB, validate fields, and
  answer a failed check with a generic 401 that doesn't say what was wrong.
- **Idempotent write-backs.** A reminder carries `reminderKey = <loanId>:<day>`. Convex saves it
  once and answers a retry with `duplicate`. The overdue list leaves out loans already reminded
  today, so re-running the workflow sends nothing twice. Loan events use a fixed id
  (`<loanId>:<status>`), and n8n skips ids it has already handled.
- **No silent failures.** Convex records every delivery attempt and retries (10 s, 1 min, 5 min).
  n8n HTTP calls retry 3 times, and any failed run triggers the error workflow, which reports the
  workflow, the failed node, the error and a link to the run. A notification that finally failed
  shows on the loan in the app.
- **Secrets** live only in `.env.local`, the Convex environment and `n8n/.env`. Workflow JSON reads
  them with `$env`; it contains no secret (checked with `grep` before each commit).
- **Double-submit protection.** Buttons are disabled with a pending label while their request
  runs, and the mutations are safe to repeat (a second "approve" changes nothing, a second identical
  request returns the first one).

## Data minimization

- Convex stores **only a first name** per person (no email, phone or Clerk profile), plus a role
  and the trusted mark.
- The public list returns **name and category only**, never the owner.
- Loan events to n8n carry only what a message needs: event type, tool name, dates, status and
  two first names. No emails, no account ids.
- The overdue endpoint returns loan id, tool name, borrower first name, due date and last reminder.
- Logs never contain signatures, secrets or personal details beyond a first name in a mock message.

## Tests and checks

```bash
npm run check   # typecheck, lint, formatting and all tests
npm test        # 100 tests: roles, loan rules, dates, signatures, HTTP endpoints, retries, idempotency
```

Backend logic was written test-first with [convex-test](https://docs.convex.dev/testing/convex-test).
The n8n workflows were imported into n8n 2.50.16 and run end to end against a signed stand-in for the
Convex endpoints: valid, repeated and wrongly signed events, a reminder run with write-backs, and
a failing run that retried 3 times and triggered the error workflow.

## More

- [docs/DECISIONS.md](docs/DECISIONS.md): the non-obvious choices and why.
- [docs/PRODUCTION.md](docs/PRODUCTION.md): what I would change for production.
- `AGENTS.md`, `CLAUDE.md` and `.claude/`: the rules the coding agents followed in this repo.
