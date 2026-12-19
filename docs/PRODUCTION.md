# What I would change for production

LendLoop is built to be small and easy to read. Before real neighbors use it, I would change this:

## Notifications and n8n

- **Real messages:** swap the two "mock: log" Code nodes for an Email (for example Resend) or Slack
  node. To send email, n8n needs an address. I would add a signed Convex endpoint that returns the
  recipient's email for one event id only, read from Clerk on demand, instead of putting emails in
  the event payload or the Convex database.
- **Run n8n properly:** queue mode with Postgres instead of SQLite, task runners in external mode,
  and regular backups of the n8n database (it holds the "already sent" event ids).
- **Alerting:** the error workflow should post to an on-call Slack channel or a pager, not a log.
  Add a Convex cron that alerts when `notifications` rows stay `failed` or `pending` too long.
- **Secret rotation:** add a key id header so two secrets can be valid while one is replaced.
- **Replay protection:** store incoming event IDs to detect repeated requests within the
  five-minute window. Use provider idempotency keys to handle a send followed by a failed write-back.
- **Large runs:** Convex reads pages of 100 and returns one combined response. Have n8n request
  a page at a time to limit response size and avoid timeouts.

## App and data

- **Time zones:** store each neighbor's time zone and compute "today" and "overdue" in it,
  instead of UTC on the server.
- **Rate limits:** limit how many requests and listings one person can create per hour (Convex
  rate-limiter component), so nobody can spam a lender.
- **Admin role:** manage admins through Clerk organization roles or a small admin screen with an
  audit log, instead of `npx convex run users:setRole`.
- **Audit log:** record who removed a listing or changed a trusted mark, and when.
- **Account deletion:** a verified Clerk webhook that deletes or anonymizes the user's row and
  listings when they delete their account (GDPR right to erasure).
- **Pagination:** lists are capped at 200 rows; use Convex pagination with "Load more" instead.
- **Moderation:** let neighbors report a listing; admins see reports on the admin page.

## Hosting, quality and monitoring

- Deploy the frontend to Vercel and use a separate Convex production deployment and Clerk
  production instance, each with its own secrets.
- Security headers (Content Security Policy, HSTS) in `next.config.ts`.
- CI that runs `npm run check` and `next build` on every pull request, plus a few Playwright
  end-to-end tests for the main flow (list, request, approve, return).
- Error monitoring with Sentry (browser and Convex) and log streaming from Convex to Datadog.

## In a healthcare-like setting

LendLoop stores almost nothing personal by design: a first name, tool listings and dates. With
health data the same habits would matter even more:

- **Data minimization:** keep identifiers and health details in separate places, and send only an
  id plus the minimum text to automations, never the details themselves.
- **Access control in the backend:** every query and mutation checks the caller (as here), with
  role checks tested like `convex/tests/*.test.ts` does, and an audit log of who read what.
- **Encryption and contracts:** encryption at rest and in transit, and a Business Associate
  Agreement (HIPAA) or Data Processing Agreement (GDPR) with every vendor that touches the data,
  including the email provider and n8n hosting.
- **Retention:** delete or anonymize records after a fixed period, and keep logs free of personal data.
