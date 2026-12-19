# LendLoop

**Borrow it from next door.** A neighborhood board where people list tools they can spare, ask to
borrow them for a date range, and track mock notifications and overdue reminders through n8n.

![Browse tools](docs/screenshots/browse.png)

| Landing page                             | Borrow dialog                                 | Admin                                | Incoming requests on a phone                      |
| ---------------------------------------- | --------------------------------------------- | ------------------------------------ | ------------------------------------------------- |
| ![Landing](docs/screenshots/landing.png) | ![Borrow](docs/screenshots/borrow-dialog.png) | ![Admin](docs/screenshots/admin.png) | ![Incoming](docs/screenshots/incoming-mobile.png) |

The illustrated catalogue uses a local drawing and matching tool icons. The screenshots use
synthetic data. See the [desktop and phone comparison](docs/BEFORE-AFTER.md)
and [design decisions](docs/DECISIONS.md).

## What it does

- **Public page:** name, tagline, how it works, and the tools free today (name and category only,
  no owner details), read from Convex. Sign in with Clerk.
- **Signed in:** list a tool (name, category, condition, description), browse listings with
  today's availability and a category filter, ask to borrow for a date range, approve or decline
  requests for your tools, cancel your own request, and mark a loan returned.
- **Views:** Browse, My listings, My requests, Incoming requests, and Admin for admins.
- **Roles, enforced in Convex functions:** admins can remove any listing, review recent loans and mark a
  lender as Trusted. Users can edit and remove only their own listings and act only on their own
  tools or their own requests.
- **n8n:** a queued event for each new request and status change (workflow 1), a daily overdue
  reminder run that writes its result back to Convex (workflow 2), and an error workflow (3).
- **Bonus:** loan cards show the latest recorded activity ("Notified today", "Reminder sent 2 days ago",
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

- **Convex is the backend.** Protected functions check the caller (`requireUser`,
  `requireAdmin`, ownership checks), then calls plain TypeScript rules in `convex/model/`.
  The wrappers in `convex/*.ts` stay thin, so the rules are easy to test and to read.
- **The browser never decides permissions.** The UI hides buttons people can't use, but the
  server checks again. Identity always comes from the verified Clerk token, never from arguments.
- **One loan row** goes `requested` → `approved` / `declined` / `cancelled`, and `approved` →
  `returned`. All allowed moves are in one map (`convex/model/loanRules.ts`). "Overdue" is computed
  (approved with a return date before the day being checked).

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
     token, add `{ "given_name": "{{user.first_name}}" }`. The app falls back to the first word of the name, then "Neighbor".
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
4. **Let Convex reach the webhook.** For cloud Convex, forward only the public HTTPS path
   `/webhook/lendloop-loan-events` to the local webhook. Keep the editor private. Compose publishes
   port 5678 on all interfaces by default, so restrict access with your firewall. Set
   `N8N_WEBHOOK_URL` in Convex to the full endpoint and `WEBHOOK_URL` in `n8n/.env` to its public
   base URL. Run `docker compose up -d n8n` again after changing the environment.
5. Watch mock outcomes with `docker compose logs -f n8n`. The demo sends no email or chat messages.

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

Use `.env.example` and `n8n/.env.example` as templates. Keep real values in the ignored
environment files and Convex deployment settings.

## Security and data minimization

- Convex derives identity from the Clerk token. Ownership and role checks run in Convex.
  Only an internal mutation can change roles. The public list returns name and category only.
- User records hold the token identifier, display name, role and trusted flag. The app does
  not store email addresses or phone numbers in these records.
- Each webhook direction uses a separate HMAC-SHA256 secret. Receivers verify the timestamp
  and raw body with a five-minute tolerance. The same signed request can be replayed within
  that window. Convex also checks request size against a 64 KiB limit.
- Loan events contain the event ID, type, loan ID, status, tool name, dates, recipient role
  and two first names. Reminders use a loan ID, daily key, borrower first name, tool name,
  due date, days overdue and last reminder time.
- Mock delivery logs contain only event ID, type and outcome. The reminder key serves as its
  event ID. Workflow execution data can contain message content, so restrict access and
  configure retention. The separate error workflow logs execution details and an error message.

## Delivery and retries

The loan mutation saves a snapshot of the message and schedules delivery in one transaction.
Retries use the original payload even after approval or a name change. Missing loans, missing
participants and older pending records without snapshots result in a terminal failure.

Convex treats a 2xx response as success. Network failures, timeouts and 5xx responses trigger
up to three retries after 10 seconds, one minute and five minutes. Configuration errors and
4xx responses stop retries. Convex keeps the attempt count, current status, update time and
latest error when present. A loan card shows only the newest notification and last reminder.
The n8n HTTP nodes allow three attempts each. Both workflows reference the error workflow,
which reports failures to the log.

At 09:00 in the configured workflow timezone, n8n requests overdue loans. Convex scans pages of
100, skips loan/day keys already recorded and combines the remaining items in one HTTP response.
Even a fully skipped page advances the cursor. Large runs can hit response size or timeout limits.
The write-back stores a reminder once per loan and UTC day key. A repeat key returns success
without another insert. Convex checks the loan exists and the key format, but does not independently
verify the send or require the key to be for today.

## Known limits

- **Bounded reads (H4).** Lists, including admin views, are capped at 200 with no next page.
  Availability and overlap checks can miss approved loans outside that limit. Identical pending
  requests may be missed too. Removal declines up to 200 open requests. Remaining requests can
  stay visible, but approval checks that the listing exists and the end date has not passed.
- **Duplicate delivery (H5).** The loan workflow remembers the last 500 event IDs after sending.
  Concurrent runs or a forgotten ID can repeat a message. The reminder workflow sends before
  writing back, so a failed write-back or overlapping runs can repeat a reminder even though
  Convex stores only one record per key.
- **Repeat actions.** Repeating the current loan transition is a no-op. Listing creation can
  create duplicates if submitted again. The UI disables action buttons while saving.
- **Calendar days.** The server uses UTC for eligibility and overdue checks. The browser uses
  local dates for availability. These can disagree near midnight, and an open page can go stale.

## Tests and checks

```bash
npm run check   # typecheck, lint, formatting and all 117 tests
npm run build   # production build
```

The tests cover Convex permissions, loan transitions, delayed delivery, signed HTTP requests,
pagination and duplicate write-backs. Tests also execute the exported mock delivery code with
synthetic inputs and check the exact log fields. The workflows were checked by automated tests
and **were not re-run live in n8n after the logging change**. These tests do not exercise the
live scheduler, workflow connections or error trigger.

## More

- [docs/DECISIONS.md](docs/DECISIONS.md): the non-obvious choices and why.
- [docs/PRODUCTION.md](docs/PRODUCTION.md): what I would change for production.
- `AGENTS.md`, `CLAUDE.md` and `.claude/`: the rules the coding agents followed in this repo.
