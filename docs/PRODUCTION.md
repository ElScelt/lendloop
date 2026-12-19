# Before a public launch

## Make delivery recoverable

- Replace mock delivery with a messaging provider. Resolve the recipient from Clerk at
  send time and keep addresses out of workflow payloads and logs.
- Use the event ID or loan/day reminder key as the provider's idempotency key. A retry
  after a timeout should return the previous result. Record attempts separately and
  alert on failed deliveries and jobs that stay pending.
- Have n8n request one page of overdue loans at a time. Test recovery after a partial run,
  including the case where a message was delivered but its write-back failed.

## Keep loan decisions correct as usage grows

- Replace the 200-row scans used for overlap and duplicate checks with indexed lookups
  that cover every relevant record. Block new requests immediately when a listing is
  removed, then decline any remaining requests in batches.
- Paginate the board, personal lists and admin views. Test that old unresolved requests
  remain discoverable after hundreds of newer entries.
- Use one neighborhood timezone for availability, approvals and reminders. Refresh open
  pages at the day boundary and test dates around daylight saving changes.

## Protect accounts and operational data

- Keep the n8n editor private. Expose only required webhook routes, rotate signing
  secrets and limit who can view workflow execution data.
- Define retention and deletion rules for account identifiers, loan history, first names
  in notification snapshots, workflow runs and backups. Test deletion with open loans.
- Rate-limit requests and listing creation. Record who changed a role, marked a lender
  trusted or removed a listing.

## Verify deployment

Use separate production credentials and deployments. Run `npm run check` and
`npm run build` in CI. Exercise a complete loan with two test accounts and verify the
scheduled reminder, duplicate write-back and failure alert against a staging n8n instance.
Test restoring the database and workflows from backup before launch.
