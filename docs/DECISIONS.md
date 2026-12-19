# Decisions

One entry per non-obvious choice: date, decision, why, other options considered.

## 2026-12-19 - Styling with CSS Modules, no Tailwind

- **Why:** gives LendLoop its own look instead of the common Tailwind default, and keeps
  styles in plain CSS that is easy to read and explain. Built into Next.js, no extra setup.
- **How:** design tokens as CSS custom properties in `app/globals.css`; one
  `Component.module.css` per component.
- **Other options:** Tailwind CSS (fast, but most take-homes look the same with it).

## 2026-12-19 - Base UI for interactive widgets

- **Decision:** `@base-ui/react` for Dialog, Alert Dialog, Toast, Select, Field, Toggle Group and
  Switch. Every interactive widget with a state or a focus rule comes from Base UI; plain buttons
  and links stay native HTML.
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

- **Decision:** Archivo (one variable file with weight and width axes: wide heavy caps for headings,
  normal width for body text) and IBM Plex Mono (labels, dates, numbers). Both SIL Open Font License,
  served from `src/app/fonts` with `next/font/local`. (Replaced Bricolage Grotesque and Instrument
  Sans in the redesign below.)
- **Why:** gives LendLoop its own character, and the build needs no request to a font CDN.

## 2026-12-19 - n8n workflows: secrets from the environment, repeats remembered in static data

- **Decision:** Code nodes read secrets and the Convex URL from environment variables (`$env`),
  passed in by docker-compose from the git-ignored `n8n/.env`. The notification workflow remembers
  handled event ids in workflow static data and answers a repeat with 200 without sending again.
- **Why:** the exported JSON contains no secret at all, and a Convex retry never double-notifies.
- **Other options:** n8n credentials (also fine, but HMAC over the raw body needs a Code node anyway).

## 2026-12-19 - Redesign: a colour-coded tool catalogue

The first look (warm paper, rounded white cards, soft shadows, one orange accent) worked but read
as a generic AI-made app. The redesign takes its direction from real, shipped sites and from
printed hardware catalogues, where each section has one flat colour.

**References** (screens studied through the Inspo archive, then checked on the live sites):

| Reference                                                         | What LendLoop took from it                                                                                                 |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [Emigre](https://www.emigre.com)                                  | Type as the decoration: very wide, heavy uppercase headlines on a plain ground.                                            |
| [Lift Type, typefaces page](https://lift-type.fr/pages/typefaces) | Flat colour tiles per item with the name set large inside: the category colour blocks on cards and the landing page index. |
| [NoGood Studio shop](https://nogood.studio/shop)                  | Small uppercase mono captions for labels and metadata; plain underlined text links.                                        |
| [Brethren Design Co. shop](https://brethrendesignco.com/shop)     | A grid held together by thin black rules instead of shadows and rounded corners.                                           |

**Design system** (all in `src/app/globals.css`, components use only these tokens):

- **Colour:** near-black ink `#111` on a neutral paper `#f1f0eb`, white surfaces. One brand
  accent, signal yellow `#ffc81e`, always with ink text. Eight category colours, each paired with
  a text colour; every pair passes WCAG AA for normal text (lowest is Garden, 5.4:1).
- **Type:** Archivo at 125% width and weight 800-900 for titles (uppercase), normal width for
  body; IBM Plex Mono caps for labels. Measured: 6 font sizes on the landing page, 5 inside the app.
- **Shape:** 1.5px ink rules, 2px corners, no soft shadows. Only floating layers (dialogs,
  menus) get a hard 6px offset shadow, so "this is on top" stays clear.
- **Category colours** live in one map (`src/lib/categories.ts`, `data-category` on the
  element, selectors in `globals.css`); a test checks every category has a colour.

**Why colour per category:** a study of colour-coded icon layouts found that colour helps search
only when it is grouped regularly, not scattered at random
([study on PubMed Central](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9792669/)). So a category
always has the same colour on the board, the filter, the landing page and the loan lists.
Colour is never the only signal: the category name is always written next to it
([WCAG 1.4.1 Use of Color](https://w3.org/WAI/WCAG22/Understanding/use-of-color.html)).

**Other options considered:** a dark theme (looks like every developer tool); keeping the
rounded "hardware tag" cards with a new palette (still read as a template); a full UI kit theme
(would look like many other apps).

## 2026-12-19 - Screen-by-screen changes in the redesign

Parts of this were changed again after the design audit (next entry): cards, loan rails, type,
landing numbers, admin Remove and the phone navigation.

- **Landing:** one huge wide headline; the eight categories as a numbered colour index next to
  the call to action (shows what you can borrow before signing in); steps as three columns
  between ink rules with big mono numbers; "Free to borrow today" cards are pure colour blocks
  (name and category only, as before, no owner data for visitors).
- **Browse:** the category filter moved from a dropdown to always-visible chips (Base UI Toggle
  Group). NN/g notes dropdowns hide the choices ("impossible for users to see all their choices
  in one glance", [Dropdowns](https://www.nngroup.com/articles/drop-down-menus/)) and recommends
  visible options for short lists ([Listboxes vs. Dropdown Lists](https://www.nngroup.com/articles/listbox-dropdown/)
  says up to about five). There are nine short labels, so they stay visible on wider screens and
  scroll in one row on phones, so the tools start near the top. Each chip carries its swatch, so
  the filter is also the colour key. The pressed chip is inverted to ink, which meets the 3:1
  state contrast of [WCAG 1.4.11](https://w3.org/WAI/WCAG22/Understanding/non-text-contrast).
  Keyboard: one Tab stop, arrow keys move, Enter or Space presses (checked in the browser).
- **Tool cards:** colour block with category, status and the name in wide caps; then a white spec
  sheet (condition as a label/value row, description, lender, actions). Status tags are square
  mono labels with their own background, so they read on any category colour.
- **My listings:** waiting requests became a yellow tag link, the one thing an owner must act on.
- **My requests, Incoming, Admin loans:** a loan is a "ticket" with a strip in the tool's category
  colour (the same colour as on the board), the tool in wide caps, dates in mono. This needed the
  loan to keep its category: `loans.toolCategory` is copied from the tool when the request is made,
  like `toolName`, so it still shows after a listing is removed.
- **Admin:** the "Mark trusted / Remove mark" button became a Base UI Switch, because the change
  applies at once with no Save button, which is when NN/g recommends a toggle
  ([Toggle-Switch Guidelines](https://www.nngroup.com/articles/toggle-switch-guidelines/)). It shows
  a visible state word ("Trusted" / "Not trusted") and has the label "Trusted lender: <name>".
  While saving it shows the new state and flips back if the server refuses.
- **Borrow dialog:** a live line says how long the loan is ("3 days · Dec 19 – Dec 21"), so nobody
  counts days. Errors still only appear after Send, not while picking dates
  ([NN/g form errors](https://www.nngroup.com/articles/errors-forms-design-guidelines/): wait until
  input is complete).
- **Form fields:** now Base UI Field (label, control, description, error wired together). Errors
  sit next to the field in red with an icon and a tinted field, as NN/g recommends (colour plus
  icon, message next to the field). Focus moves to the first invalid field.
- **Remove listing:** buttons say what happens, "Keep listing" and "Remove listing", instead of a
  vague "Keep it" ([NN/g Confirmation Dialogs](https://www.nngroup.com/articles/confirmation-dialog/):
  labels that "summarize what will happen"). Focus starts on "Keep listing", the least
  destructive action ([APG Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialogmodal/)).
- **Empty, loading and error states:** empty states explain the place and offer one action
  ([NN/g Empty States](https://www.nngroup.com/articles/empty-state-interface-design/)); loading
  uses placeholders shaped like the real cards (NN/g calls skeletons a placeholder for loading
  content, [video summary](https://www.nngroup.com/videos/skeleton-screens-vs-progress-bars-vs-spinners/));
  error pages use the same layout with a red icon tag.
- **Header:** mono caps navigation; the current page is inverted to ink, so it does not depend on
  colour alone.

**Checked after the redesign** (headless Chromium on a mock-data copy of the app, 1280px and
390px): no text below WCAG AA contrast, no horizontal overflow at 390px, no control smaller than
24x24px ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)), every
focus stop has a visible outline, dialogs focus the right element and return focus on Esc.

## 2026-12-19 - Fixes from the design audit

A design audit of the redesign found 11 issues (numbered F1–F11 below). All 11 were fixed; the
logo itself was kept on purpose.

- **F1 Template-looking type:** tiny monospace capital labels, decorative 01–08 / 01–03 numbers
  and the yellow highlighted eyebrow are gone. Wide heavy caps stay only for the landing headline,
  page titles and tool names; labels, navigation and badges use the body font in sentence case.
  Mono is kept only for loan dates, where fixed-width digits line up.
- **F2 Availability buried:** on tool cards the category colour shrank from a third of the card to
  an 8px band. Right under the name, one line says "Free today" (green) or "Lent out · free from
  Dec 23" (amber), or "was due back …" when overdue. The server now returns `freeFrom`, the first
  day no approved loan covers (back-to-back loans are skipped, tested), and the Borrow dialog
  opens on that day for a lent-out tool. Every category also got a small lucide pictogram
  (a drawn ladder, since lucide has none).
- **F3 One colour, several meanings:** loan cards now have a rail coloured by status (red overdue,
  amber waiting, green lent out, grey closed); the category is plain text. "Trusted lender" is an
  ink outline with a check, and "requests waiting" is amber, so yellow means power tools and the
  brand only.
- **F4 Admin Remove in the Browse flow:** admins see the same Browse cards as everyone. A new
  Listings table on Admin (`admin.listAllTools`, admin-only, tested) has the Remove button.
- **F5 Too little on screen:** condition moved into the meta line ("Good condition · Lent by
  Mari"), inner dividers removed, description clamped to two lines; the grid fits four cards per
  row at 1280px.
- **F6 Phone navigation hid Incoming and Admin:** on phones the views are a fixed bottom tab bar
  with icons and short labels (all five visible, in thumb reach); desktop keeps the top bar.
  Content and toasts leave room for the bar, including the iPhone home indicator.
- **F7 Landing tiles looked clickable:** each category tile is now a link to the board filtered by
  that category (visitors sign in first), with a hover state, an arrow and a visible focus ring.
- **F8 Default Next.js favicon:** replaced by the LendLoop mark: `src/app/icon.svg`,
  `apple-icon.png` (180px) and a 16/32/48px `favicon.ico`.
- **F9 Seven font weights:** three tokens now, `--weight-body` 400, `--weight-ui` 600,
  `--weight-display` 900. IBM Plex Mono ships one weight (500) and is only used for dates.
  The smallest text size went from 12px to 13px.
- **F10 Dividers stopping short:** the status badge moved into the card's header row, so the body
  spans the full width.
- **F11 Buttons moving around on Incoming:** every loan card ends with the same action row:
  full-width buttons on phones, right-aligned from tablet width.

**Checked after the fixes** (mock-data copy, 1280px and 390px): no contrast failures, no
horizontal overflow (a wide admin table scrolls inside its own box), no control under 24x24px,
5 font sizes in the app and 6 on the landing page, keyboard and dialog focus as before.

## 2026-12-19 · Phone navigation and moderation

Keep the five labeled tabs. Reserve their height during keyboard scrolling because the second Borrow button could receive focus behind them. Stack listing facts on narrow screens so a moderator sees the tool and the full Remove action together. Horizontal scrolling separated those two facts.

## 2026-12-19 · Illustrated tool library

A local SVG drill and tape measure introduce the board without implying that listings have photos. Forest ink, warm paper and the existing yellow mark carry through the controls. Category links take one row on wide screens so actual availability comes before instructions. We kept local Archivo instead of adding a font download.

## 2026-12-19 · Browse and listings

The phone filter uses the existing Base UI Select, with the same URL as the wide filter row. A scrolling strip concealed the active category on direct visits. Show complete lender notes in the catalogue because there is no separate detail page. Sentence-case names leave space for the actual instructions.

## 2026-12-19 · Loan decisions and account recovery

Use a compact row for each loan on larger screens, with the status and dates together. Keep the same reading order and stack controls on phones. A written badge carries the state without repeating its color down the side. Account errors now offer reload because a neighbor cannot change deployment settings.

## 2026-12-19 · Form recovery

On phones an error toast covered the Save button. Keep submission failures in the form so people can retry immediately and read the message until their next attempt. When a dialog has closed, keep the toast so the failure is still reported.

## 2026-12-19 - Keep the original notification payload

Store the signed message data when the loan changes. Rebuilding it at delivery time could
notify the wrong person after an approval. Check that the loan and both people still exist
before sending. Fail old pending rows without snapshots explicitly because the original
names and message cannot be recovered reliably. Existing completed rows remain valid.

## 2026-12-19 - Page overdue reads in the HTTP action

Follow Convex cursors even when a whole page has already received reminders. Keeping the
loop in the action preserves the signed n8n request and response. For larger deployments,
move the cursor to the workflow so each HTTP response also has a size bound.
