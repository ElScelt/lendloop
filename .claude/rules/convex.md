---
paths:
  - "convex/**"
---
# Convex rules

Sources: docs.convex.dev best practices, Convex + Clerk docs. Convex is a public API: anyone can
call a public function with any arguments, so every public function defends itself.

## Every public function

- Has `args` validators (`v.id("tools")`, `v.string()`, ...) and, where useful, a `returns` validator.
- Checks the caller first, at the top, with helpers from `convex/model/auth.ts`:
  - `requireUser(ctx)` -> the `users` row for `ctx.auth.getUserIdentity()`, or throws
  - `requireAdmin(ctx)` -> same, but throws unless `role === "admin"`
  - `requireToolOwner(ctx, toolId)` / similar: load the row, compare its owner to the caller
- Is small and specific (`approveRequest`, `declineRequest`), not one big `updateLoan` that takes
  any fields. Specific functions are easier to secure and to explain.
- Keeps the wrapper thin: the logic sits in plain functions in `convex/model/`, called directly.
- Does one complete thing in one transaction (atomic). Write its test in `convex/tests/` first.

## Users and roles

- `users` table: `tokenIdentifier` (from Clerk identity, indexed `by_token`), `name`,
  `role: "user" | "admin"`, `isTrustedLender`. Create/update the row on first sign-in
  (`users.store` mutation), never from client-sent data.
- Role changes only through an internal mutation (run with `npx convex run` or the dashboard),
  never from the browser. Document how to make the first admin in the README.

## Internal vs public

- Anything only the server should run (sending notifications, write-backs from n8n, role changes)
  is `internalQuery` / `internalMutation` / `internalAction`.
- `ctx.scheduler`, crons and `ctx.run*` only call `internal.*`, never `api.*`.
- Actions only when you must talk to the outside world (calling n8n). Everything else is a query
  or mutation, because those are transactional and retried safely by Convex.
- From an action, read or write in one `ctx.runQuery`/`ctx.runMutation` call, not several in a
  row (each is its own transaction and can see different data).

## Database

- Read with indexes (`.withIndex("by_owner", q => q.eq("ownerId", userId))`), not `.filter()`.
  Add the index to `schema.ts` when you need it. Drop indexes that are a prefix of another one.
- Bounded reads: `.take(n)` or pagination for lists that can grow; `.collect()` only for small sets.
- Separate tables linked by `Id`s (`users`, `tools`, `loans`, `reminders`, `webhookEvents`),
  not nested documents.
- Pass the table name to `ctx.db.get/patch/replace/delete` (`ctx.db.patch("loans", id, {...})`).
- `await` every promise (`db.patch`, `scheduler.runAfter`).

## Gotchas

- No `Date.now()` inside queries (results go stale and caching breaks). Compute "now" in a
  mutation/action/HTTP action and pass it in, or pass a day string (`YYYY-MM-DD`) from the caller.
- Loan status is a union (`"requested" | "approved" | "declined" | "returned" | "cancelled"`).
  Allowed changes live in one function (`model/loans.ts`), and every change is checked against it:
  e.g. only `requested -> approved/declined`, only `approved -> returned`.
- Overlapping loans: approving a request must fail if the tool already has an approved loan for
  overlapping dates. Test it.
- Read env vars through the typed `env` from `./_generated/server` (declared in
  `convex/convex.config.ts`) if the installed Convex version supports it; otherwise `process.env`.
  Missing secret = throw at startup of the function, never silently skip.
- In the browser use `useConvexAuth()` (not Clerk's `useAuth()`) to know if Convex sees the user,
  and pass `"skip"` to `useQuery` until signed in.
- `convex/_generated/` is generated: commit it, never edit it.
