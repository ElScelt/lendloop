# LendLoop

Neighborhood tool-lending board. Take-home for Fluence (graded on code clarity, security thinking,
UX, n8n reliability and docs), followed by a live walkthrough where Edgar explains every part.
So the code must be simple enough to explain line by line. When in doubt, choose the boring, obvious way.

Stack: TypeScript (strict), Next.js 16 App Router, Clerk (auth), Convex (database + backend
functions), n8n (automations, Docker locally), CSS Modules + Base UI primitives, Vitest + convex-test.

## Commands

- Install: `npm install`
- Dev: `npm run dev` (Next.js and `npx convex dev` together)
- Typecheck: `npm run typecheck` (`tsc --noEmit`)
- Lint: `npm run lint`
- Test all: `npm test` (`vitest run`) - one file: `npx vitest run convex/tests/loans.test.ts`
- Format: `npm run format` (Prettier)
- Everything: `npm run check` (typecheck + lint + format check + test). Run it before you say a task is done.
- n8n locally: `docker compose up -d n8n` (editor on http://localhost:5678)

If a script is missing from package.json, add it first.

## How to work

1. Plan first. For anything bigger than a small fix, write a short plan (files to touch, data
   changes, how you will test it) and wait for Edgar's OK before writing code.
2. Test first (TDD) for Convex logic and webhook code: write a failing test, make it pass with
   the simplest code, then clean up (red, green, refactor). UI: see Testing below.
3. Build in small vertical slices: one feature end to end (test, schema, Convex function, UI), then
   `npm run check`, then commit. Do not start the next slice with a failing check.
4. Show evidence, not claims: paste the command you ran and the end of its output.
5. After each slice, explain it in simple English (Edgar is not a native speaker): what changed,
   why, and which files. Max ~10 lines. Explain any technical term you use.
6. Ask before: adding a dependency, changing the folder structure, changing the data model in a way
   that breaks existing data, or changing the webhook signing scheme.
7. If something is unclear, ask one question instead of guessing.
8. Record each non-obvious decision in `docs/DECISIONS.md` (date, decision, why, other options).

## Code style

Edgar's principles: KISS, DRY, SOLID, TDD, atomicity, and code that reads like a book.

### Reads like a book
- Plain names that say what a thing does: `approveLoanRequest`, `isLoanOverdue`, `overdueLoans`.
  No abbreviations. Booleans start with is/has/can. Functions start with a verb.
- Top-down order: the main exported function first, its helpers below it, in the order they are
  called. A reader should understand the file from the first 20 lines.
- Comments explain *why*, not what. Each file starts with one line saying what it is for.

### Size (guidelines, not hard limits)
- Functions: about 20 lines. Longer means it does two things: split it.
  React components: about 20 lines of logic; JSX markup may run a bit longer.
- Files: about 80 lines, at most ~100. Over that, split by responsibility.
- Test files may be longer (many small tests), but each test stays short and clear.
- `convex/schema.ts` may be longer: one place for the whole data model is easier to read.

### KISS
- The simplest code that works and is easy to explain. Early returns, no deep nesting,
  no clever one-liners, no patterns "for later".

### DRY
- Before writing something, look for an existing component, hook or helper and reuse it.
- When the same logic or UI is needed in a second place, extract it into one shared
  component or function instead of copying it. Only merge things that are really the same
  idea; two things that only look alike stay separate.
- One source of truth for types: derive them from Convex validators and the schema
  (`Infer<typeof loanStatus>`, `Doc<"loans">`); never redeclare the same shape by hand.
- Before writing new code, search the repo (`grep`) for an existing version and use it.

### No hardcoding
- No magic numbers or strings. Limits, timings (5-minute signature window, retry delays),
  status names, categories, route paths and repeated UI text are named constants in one place:
  `convex/model/constants.ts` (backend and shared) or `src/lib/constants.ts` (UI only).
- Anything that changes per environment (URLs, webhook endpoints, secrets, admin setup) comes
  from env vars, each listed in `.env.example` with a comment. No hardcoded URLs or keys.

### Double-submit protection (no button spam)
- Every action button is disabled and shows a pending state ("Saving...") while its request
  runs, and is enabled again when it finishes or fails. No fixed delay before a button works.
- The matching Convex mutation is safe to repeat: it checks the current status first, so a
  second "request", "approve" or "return" does nothing harmful.
- Search and filter inputs are debounced (wait ~300 ms after typing stops; named constant).

### SOLID, the TypeScript and React way
- Single responsibility: one job per function, component and file. Convex wrappers check
  access and call model logic; model logic holds the rules; components show data.
- Open/closed: add a new case by adding data (e.g. a new category in one list), not by
  editing many `if`s across files.
- Liskov and interface segregation: small, specific prop types and function arguments; pass
  only what is needed, never a whole object "just in case".
- Dependency inversion: pass things in (ctx, `now`, secrets) instead of reaching for globals,
  so the code is easy to test.

### Atomicity
- One Convex mutation = one action for the user, done fully or not at all. Never split one
  change (e.g. approve a request and update the tool) across two mutations.
- One commit = one complete, working change (see Git).

### TypeScript and errors
- No `any`, no `as` casts to silence errors, no `@ts-ignore`. Let types come from Convex
  (`Doc<"tools">`, `Id<"loans">`) and validators instead of writing them twice.
- No dead code, no commented-out code, no TODOs without a reason.
- Named exports, except where Next.js needs a default export (page, layout, etc).
- Dates: store timestamps as numbers (ms since epoch), loan dates as `YYYY-MM-DD` strings.
- Errors the user should see: `throw new ConvexError("...")` with a clear message.
  Never swallow an error: handle it, or let it fail loudly.

### Styling (CSS Modules, no Tailwind)
- Next.js built-in CSS Modules: one `ComponentName.module.css` next to each component.
- Design tokens (colours, spacing scale, radius, font sizes, shadows) are CSS custom properties
  in `src/app/globals.css`. Modules use `var(--...)`; never hardcode hex colours or pixel sizes there.
- Class names in camelCase that say what the element is (`toolCard`, `statusBadge`).
- CSS files follow the same size guideline (~80-100 lines). When styles repeat, make a shared
  component (e.g. `Button`) instead of copying CSS. No Tailwind.
- Interactive widgets (dialog, confirm, toast, select, menu, tooltip) use Base UI
  (`@base-ui/react`, unstyled, accessible), wrapped once in `src/client/components/ui/` and styled with
  CSS Modules. No other UI kit. Icons: `lucide-react`. See `docs/DECISIONS.md`.

## Project structure

Important things up front, details in subfolders: the top of each folder shows the main
files (routes, public Convex API); helpers, model logic and tests sit one level down.

```
src/
  app/                   routes only (pages, layouts); small route-specific parts in _components/
    page.tsx             public landing + read-only tool list
    (app)/               signed-in area: tools/, my-listings/, my-requests/, incoming/, admin/
  client/                browser code: components/ (shared UI, components/ui for primitives),
                         hooks/ (data hooks), providers/ (Clerk + Convex + toasts)
  server/                server-only Next.js code (page protection); never imported by client code
  lib/                   shared pure helpers and UI constants (dates, formatting, routes, copy)
  proxy.ts               clerkMiddleware() only
convex/                  at the repo root, where Convex expects it
  schema.ts              all tables and indexes
  tools.ts loans.ts users.ts admin.ts   public queries/mutations, thin wrappers
  model/                 plain TypeScript business logic + auth helpers (requireUser, requireAdmin)
  http.ts                HTTP routes for n8n (thin: verify, parse, call internal function)
  notifications.ts       internal action that sends signed events to n8n
  tests/                 Convex tests (*.test.ts), one file per area
n8n/workflows/           exported workflow JSON (no secrets inside)
docs/                    DECISIONS.md, PRODUCTION.md
docker-compose.yml       local n8n
.env.example             every env var name with a comment, no values
```

## Security rules (no exceptions)

- Authorization lives in Convex functions. The UI may hide buttons, but every public query and
  mutation checks who is calling and what they may do. Middleware/proxy is not security.
- Never trust ids, roles or emails sent by the client. Get the caller from `ctx.auth`.
- Users can only edit or delete their own listings and act only on their own tools or their own
  requests. Admins can remove any listing, see all loans and mark a lender as Trusted.
- Send the minimum data: the public tool list returns name and category only. Never return another
  user's email or private details. Webhook payloads carry only the fields the workflow needs.
- Secrets only in env vars (`.env.local`, Convex env, n8n credentials). Never in code, logs, test
  fixtures, commits or exported n8n JSON. Never print or read `.env.local` contents.
- Do not log personal data, secrets or signature headers.
- Webhooks are HMAC-signed in both directions (details in `.claude/rules/n8n-and-webhooks.md`).

## Stack rules (read before touching that area)

- `convex/**` -> `.claude/rules/convex.md`
- `src/**` -> `.claude/rules/frontend.md` (includes the UX rules: skeletons,
  real progress only, optimistic updates, feedback, empty states, mobile, accessibility)
- `convex/http.ts`, `convex/notifications.ts`, `n8n/**` -> `.claude/rules/n8n-and-webhooks.md`

## Testing

- TDD for everything with rules in it: Convex functions and `convex/model/`, webhook signing,
  idempotent write-backs, and pure helpers in `src/lib/`. Write the failing test first.
- Must be tested: permission checks (owner vs other user vs admin), loan status changes,
  overlapping dates, overdue detection, signature verification, duplicate write-backs.
- UI: no component tests for this project. Keep logic out of components (in `src/lib/` or Convex)
  so it is tested there. Check screens by running the app.
- Tests read like sentences: `it("lets the tool owner approve a request")`,
  `it("rejects an approval from someone who is not the owner")`. Grouped with `describe` per
  function. Inside each test: arrange, act, assert, separated by a blank line.
- One behaviour per test. Each test sets up its own data (small setup helpers are fine).
- Use convex-test with Vitest for Convex functions.
- When you fix a bug, first write a test that fails because of it.
- Never delete, skip or weaken a test to make the check pass. If a test is wrong, say so and why.

## Git

- Never add co-author or AI attribution trailers to commits.
- Atomic commits: one complete, working change each (code + its tests), Conventional Commits: `feat(loans): approve and decline requests`.
- Commit only when `npm run check` passes. Never commit `.env*` (except `.env.example`).
- Never force push, rewrite history or delete branches without asking.

## Do not touch

- `convex/_generated/` (generated by `npx convex dev`; commit it, never edit it)
- `.env.local` and any real secret
- Workflow JSON in `n8n/workflows/` must match what runs in n8n. If you write or edit it as a file,
  Edgar imports it into n8n, tests it, and exports it again before it is committed.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
