---
paths:
  - "src/**"
  - "**/*.css"
---
# Frontend rules (Next.js 16 App Router + Clerk + Convex)

## Setup facts (check the installed versions before relying on them)

- Next.js 16 uses `src/proxy.ts` (not `middleware.ts`). It runs `clerkMiddleware()` and nothing else.
  Clerk deprecated `createRouteMatcher()` for route protection: do not use it.
- Signed-in routes: call `await auth.protect()` at the top of the server `layout.tsx` and
  `page.tsx` of the `(app)` group. This is for a clean redirect to sign-in; the real security
  is still in Convex functions.
- `<ClerkProvider>` wraps `<ConvexClientProvider>` (a `"use client"` component using
  `ConvexProviderWithClerk`), never the other way round.

## Components

- Server components by default. Add `"use client"` only to the smallest component that needs
  hooks, state or event handlers (most Convex data components will be client components).
- Before making a component, check `src/client/components/` for one to reuse or extend.
- One component per file, PascalCase file name (`ToolCard.tsx`). Route-only parts go in that
  route's `_components/`; move to `src/client/components/` as soon as a second route needs them.
- Props are typed with a plain `type Props = {...}` in the same file.
- Keep components short. If a component mixes data loading and a big layout, split it into a
  small data wrapper and a presentational component.

## Data and state

- Read data with `useQuery(api.x.y, args)`. `undefined` means loading: show a skeleton
  (see UX), never a blank screen.
- Write with `useMutation`. Follow "Double-submit protection" in AGENTS.md, show success or
  the `ConvexError` message, and never fail silently.
- Every list has four states: loading, empty, error, and data.
- Forms: validate on the client for a nice message, but Convex validates again (it is the truth).
- No global state library. Local `useState`, and the URL (search params) for filters such as
  the category filter, so a filtered view can be shared and reloaded.

## UI components

- Base UI (`@base-ui/react`) for anything with tricky focus or keyboard behaviour: Dialog,
  Alert Dialog (confirm delete), Toast, Select (category filter), Menu, Tooltip. Never hand-build
  these. Wrap each one once in `src/client/components/ui/` (e.g. `ConfirmDialog.tsx` +
  `ConfirmDialog.module.css`) and use the wrapper everywhere.
- Style Base UI parts by passing `className={styles.x}` and target their state attributes in
  CSS (e.g. `.thumb[data-checked]`; check each component's API page for its attributes).
- Plain elements (buttons, inputs, cards, badges) are our own small components in `src/client/components/ui/`.
- Show the "Trusted Lender" badge and "Reminder sent X days ago" on loans where relevant.
- Dates shown in the user's locale; stored as described in the Convex rules.

## Visual design (Refactoring UI, WCAG 2.2)

- Design tokens first, in `src/app/globals.css`: a spacing scale (4, 8, 12, 16, 24, 32, 48, 64 px),
  a type scale (about 6 sizes), one brand colour with shades, 8-10 greys, and success/warning/
  danger colours. Use only these; no one-off values.
- Hierarchy through weight and colour, not only size: primary text dark, secondary text grey,
  one clear primary button per screen, secondary actions quieter.
- Start with generous white space. Labels sit closer to their own input than to the next field.
- Fewer borders: separate things with spacing, background shades or a soft shadow.
- Text lines 45-75 characters wide; line height ~1.5 for body text.
- Give LendLoop its own personality (a chosen font via `next/font`, accent colour, corner radius),
  consistent on every screen, so it doesn't look like a default template.
- Contrast at least 4.5:1 for body text and 3:1 for large text and icons (WCAG 2.2 AA).
  Targets at least 24x24 px (aim for 44x44 on touch). Colour is never the only signal.
- Accessible by default: real `<button>`, `<label>`, `<a>` elements, visible focus outline.

## UX (graded by Fluence; Nielsen Norman Group's 10 heuristics)

- Loading: skeleton placeholders shaped like the real content (cards, rows), not a bare
  "Loading..." text. Keep the layout from jumping when data arrives.
- Progress: a real percentage bar only when progress is truly measurable (e.g. a file
  upload). Never a fake one; otherwise a skeleton or a spinner on the button.
- Quick actions (approve, decline, mark returned): optimistic update with
  `useMutation(...).withOptimisticUpdate(...)` so the screen changes at once; if the server
  says no, the change rolls back and a clear message says why.
- Feedback after every action: a short success message (e.g. a toast "Request sent") or the
  error in plain words, with what to do next.
- Empty states say what to do next and give the button for it ("No tools yet. List your first tool").
- Confirm before anything destructive (delete a listing, admin removal).
- Responsive: works on a phone first (one column, large tap targets), then wider screens.
- Keyboard and screen reader friendly: every action reachable by Tab, focus moves to new
  dialogs and back, form errors linked to their field, status changes announced (`aria-live`).
- Speak the user's language: "Borrow", "Lend", "Return", never internal words like "loan status".
- Let users undo or cancel: cancel a pending request, close any dialog with Esc or a Cancel button.
- Error messages say what went wrong and how to fix it, next to the field it is about.
- Keep it consistent: the same action has the same label, colour and place on every screen.
