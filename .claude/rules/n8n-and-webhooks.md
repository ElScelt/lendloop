---
paths:
  - "convex/http.ts"
  - "convex/notifications.ts"
  - "convex/model/webhooks*.ts"
  - "n8n/**"
  - "docker-compose.yml"
---
# n8n and webhook rules

Sources: OWASP Webhook Security Cheat Sheet, Convex HTTP actions docs, n8n docs (Webhook node,
error handling, retries). Graders look at reliability here: no silent failures, no duplicates.

## Signing (both directions, same scheme)

- Two secrets, one per direction: `N8N_WEBHOOK_SECRET` (Convex -> n8n) and
  `CONVEX_WEBHOOK_SECRET` (n8n -> Convex). Long random values, listed in `.env.example` without values.
- Headers on every call: `x-lendloop-timestamp` (unix seconds), `x-lendloop-event-id` (unique id),
  `x-lendloop-signature: sha256=<hex>` where the HMAC-SHA256 is over `${timestamp}.${rawBody}`.
- Verify against the raw body text before parsing JSON.
- Compare in constant time. In Convex use Web Crypto `crypto.subtle.verify("HMAC", ...)`
  (HTTP actions run in the default runtime, no Node.js `crypto`). In n8n use a Code node with
  `crypto.timingSafeEqual` (allow the built-in in docker-compose, e.g.
  `NODE_FUNCTION_ALLOW_BUILTIN=crypto`), and enable the Webhook node's Raw Body option.
- Reject if the timestamp is more than 5 minutes from now (replay protection).
- Put signing and verifying in one small module (`convex/model/webhooks.ts`) with tests:
  valid signature, wrong secret, changed body, old timestamp, missing headers.

## Convex HTTP endpoints (`convex/http.ts`)

- Each route: POST only (405 otherwise), size limit (reject bodies over ~64 KB), verify
  signature (401 with a generic message, never say why), parse and validate the body
  (400 if malformed), then call one `internal` mutation or query.
- Return 2xx only after the mutation has committed. HTTP actions are served from the
  `.convex.site` URL, not `.convex.cloud`.
- Overdue list endpoint returns only what the reminder needs: loan id, tool name, borrower first
  name, due date, last reminder date. Compute "today" here (not in a query) and pass it in.

## Idempotency (no duplicate reminders, no double processing)

- Reminder write-back carries `reminderKey = "<loanId>:<YYYY-MM-DD>"`. The mutation looks it up
  in `reminders` (index `by_key`); if it exists, return success without writing again.
- The overdue list leaves out loans already reminded today, so a re-run of the workflow is safe.
- Outgoing events use a deterministic event id (e.g. `<loanId>:<status>`) so n8n can recognise
  repeats.

## Convex -> n8n notifications

- The mutation that creates a request or changes its status schedules
  `internal.notifications.send` with `ctx.scheduler.runAfter(0, ...)`. Scheduling inside the
  mutation means the notification only goes out if the change was saved.
- The action signs and POSTs. On a network error or 5xx it reschedules itself with backoff
  (e.g. 3 tries: 10 s, 60 s, 5 min). Every attempt and the final result (sent / failed) is
  stored, so a failure is visible in the data and the logs, never silent.
- Payload is minimal: event type, event id, loan id, tool name, first names, dates, status.
  No emails or Clerk ids.

## n8n workflows

1. **Borrow request notification:** Webhook (Raw Body) -> verify signature (Code) -> IF valid ->
   build the message -> notify (a mock log node is fine) -> Respond to Webhook 200.
   Invalid signature -> Respond 401.
2. **Daily overdue reminders:** Schedule Trigger (daily) -> sign and POST to the Convex overdue
   endpoint -> split into items -> send reminder (mock log is fine) -> sign and POST write-back
   with `reminderKey` per loan.
3. **Error handler:** Error Trigger -> log/notify with workflow name, node, execution id and
   error message. Set it as the Error workflow in the settings of workflows 1 and 2.

- HTTP Request nodes: Retry On Fail on (n8n caps Max Tries at 5 and Wait at 5000 ms).
- Use Stop and Error for impossible states so the execution fails and the error workflow runs.
- Name every node for what it does ("Verify signature", not "Code1").

## Secrets in n8n

- Never type a secret into a node field: it ends up in the exported JSON. Read it from an env
  variable passed in docker-compose (`$env.CONVEX_WEBHOOK_SECRET`; if n8n blocks `$env`, set
  `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`) or from an n8n credential.
- Before committing an export: `grep` the JSON for each secret value and for `Bearer`. Must be empty.
- docker-compose reads secrets from a git-ignored `.env`; commit only `.env.example`.
