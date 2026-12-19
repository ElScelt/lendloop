# Decisions

One entry per non-obvious choice: date, decision, why, other options considered.

## 2026-12-19 - Styling with CSS Modules, no Tailwind

- **Why:** gives LendLoop its own look instead of the common Tailwind default, and keeps
  styles in plain CSS that is easy to read and explain. Built into Next.js, no extra setup.
- **How:** design tokens as CSS custom properties in `app/globals.css`; one
  `Component.module.css` per component.
- **Other options:** Tailwind CSS (fast, but most take-homes look the same with it).

## 2026-12-19 - Base UI for interactive widgets

- **Decision:** `@base-ui/react` for Dialog, Alert Dialog, Toast, Select, Menu, Tooltip.
- **Why:** dialogs, menus and toasts need correct focus handling, keyboard support and
  screen-reader labels, which are easy to get wrong by hand. Base UI is unstyled, so it fits
  CSS Modules and our own design. It reached v1 in early 2026 (v1.6.0 in June 2026) and is
  maintained full-time by MUI with people from the Radix and Floating UI teams.
- **Other options:** Radix UI primitives (similar API, but its future became less certain
  after its acquisition); a full styled kit like MUI or shadcn/ui (heavier, or tied to Tailwind,
  and the app would look like many others); building everything by hand (more code, more
  accessibility bugs).

## 2026-12-19 - Icons with lucide-react

- **Why:** one consistent, well-known icon set, imported per icon so only used icons are shipped.

## 2026-12-19 - Webhook signing scheme

- **Decision:** HMAC-SHA256 over `${timestamp}.${rawBody}`, headers `x-lendloop-timestamp`,
  `x-lendloop-event-id`, `x-lendloop-signature`; 5-minute window; one secret per direction.
- **Why:** follows the OWASP Webhook Security Cheat Sheet: signs the exact bytes, blocks replays,
  and a leaked secret only affects one direction.

## 2026-12-19 - Folder layout: src/app, src/client, src/server, src/lib

- **Decision:** routes in `src/app`, browser code in `src/client` (components, hooks, providers),
  server-only Next.js code in `src/server` (guarded by `import "server-only"`), shared pure helpers
  and UI constants in `src/lib`. Convex stays in `convex/` at the root, where its CLI expects it.
- **Why:** Edgar's preferred layout; it makes the client/server boundary visible in the path.
- **Other options:** `app/` + `components/` at the root (Next.js default); moving Convex into `src/`
  with `convex.json` (works, but every Convex doc and tool assumes the root folder).

## 2026-12-19 - Borrow requests and loans are one table

- **Decision:** a `loans` row is created as `requested` and moves to `approved`, `declined`,
  `cancelled` or `returned`. Allowed moves live in one map (`convex/model/loanRules.ts`).
- **Why:** a request and its loan share every field (tool, people, dates); one row means no copying.
  "Overdue" is not stored: it is `approved` with a return date in the past, so it can never be stale.
- **Copies on the loan:** `toolName` and `lenderId` are copied from the tool, so a loan stays
  readable and returnable even after the listing is removed.

## 2026-12-19 - Removing a listing declines its open requests

- **Why:** a borrower should never wait on a tool that no longer exists, and the decline sends them
  the normal notification. Approved loans stay, so the tool can still be marked returned.
- **Admins** can remove any listing but cannot edit other people's listings (the brief gives admins
  removal, not editing).

## 2026-12-19 - "Today" comes from the browser for queries, from the server clock for writes

- **Why:** Convex queries must not read the clock (results are cached and would go stale), so
  availability queries take `today` as an argument. Mutations and HTTP actions use the server's
  UTC date. Trade-off: near midnight a neighbor in another time zone can see a one-day difference.
  See `docs/PRODUCTION.md`.

## 2026-12-19 - Notifications: a delivery log table and retries in Convex

- **Decision:** every status change writes a `notifications` row (`pending`) and schedules an
  internal action in the same transaction. The action signs and POSTs to n8n, then records the
  result. Network errors and 5xx retry after 10 s, 1 min and 5 min; 4xx and missing config fail
  at once. A final failure is logged and stays visible in the app ("Notification could not be sent").
- **Why:** the event goes out only if the change was saved, and no failure is silent.
- **Event id** is `<loanId>:<status>`, the same on every retry, so n8n can skip repeats.

## 2026-12-19 - Plain Next.js config (no Cache Components)

- **Decision:** removed `cacheComponents` and `partialPrefetching` that `create-next-app` 16.5 turns on.
- **Why:** all data loads in the browser through Convex, so these features add rules (Suspense around
  every session read, no clock reads in client components) without making pages faster.

## 2026-12-19 - Self-hosted fonts

- **Decision:** Bricolage Grotesque (headings), Instrument Sans (body) and IBM Plex Mono (labels),
  all SIL Open Font License, served from `src/app/fonts` with `next/font/local`.
- **Why:** gives LendLoop its own character, and the build needs no request to a font CDN.

## 2026-12-19 - n8n workflows: secrets from the environment, repeats remembered in static data

- **Decision:** Code nodes read secrets and the Convex URL from environment variables (`$env`),
  passed in by docker-compose from the git-ignored `n8n/.env`. The notification workflow remembers
  handled event ids in workflow static data and answers a repeat with 200 without sending again.
- **Why:** the exported JSON contains no secret at all, and a Convex retry never double-notifies.
- **Other options:** n8n credentials (also fine, but HMAC over the raw body needs a Code node anyway).
