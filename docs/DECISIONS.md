# Engineering decisions

Decisions recorded on 19 December 2026.

## Keep permissions next to the data

Clerk identifies a person. Convex looks up their role using the token identifier and checks
ownership before changing a listing or loan. An admin can remove another person's listing
but cannot edit it. A hidden button would leave direct calls to the API unprotected.

The public query builds a separate response containing just the tool name and category.
That keeps the owner and database IDs out of the browser response even if the UI changes.

## Keep a request and its loan in one row

Approval changes the request's status. Keeping the same ID avoids copying records between
tables and gives reminders a stable reference. The lender and borrower can still see what
was borrowed because the loan keeps the tool name and category from the time of the request.

A pending request does not reserve a tool. Approval checks that the listing still exists,
the end date has not passed and the requested dates do not overlap an approved loan.
Removal declines up to 200 pending requests and leaves approved loans returnable. The
[read limits](../README.md#known-limits) matter for tools with many requests.

## Treat borrowing dates as calendar days

Both endpoints of a loan count toward the 30-day limit. A tool due on Friday becomes
overdue on Saturday if the lender has not marked it returned. Computing this from the
approved status and due date avoids a nightly job to update every loan.

The browser passes its local day to availability queries. Convex uses UTC for writes and
reminders. These can disagree near midnight. A shared neighborhood timezone would give
everyone the same cutoff.

## Save the message when the loan changes

A lender can approve a request before the first notification reaches n8n. Reading the
latest status on retry could send the approval to the borrower twice and skip the lender.
The mutation saves the original recipient, status and message fields, then schedules the
send in the same transaction. The external request runs after the transaction commits.

Retries use the saved payload. A missing loan, participant or original payload ends delivery
with a recorded failure. The row holds the attempt count and latest result. The loan card
shows the newest notification, so an earlier failure can be superseded.

## Separate request verification from duplicate handling

Each direction uses its own secret to sign the timestamp and raw body. Verifying the raw
bytes avoids differences in how the two systems serialize JSON. The five-minute window
limits how long a signed request is accepted. A valid request can still arrive twice.

The notification workflow remembers 500 recent event IDs. For reminders, Convex stores
one write-back per loan and day. A crash between delivery and recording the result can
still lead to a second message. The [production plan](PRODUCTION.md) covers that gap.

Convex reads overdue loans in pages of 100, following the cursor even when every loan on
a page has already been reminded. Returning one combined response keeps the n8n workflow
simple at the cost of a practical limit on response size.

## Make availability easy to scan

The illustrated tools introduce the board without suggesting that lenders must upload
photos. Category icons always have labels. Loan cards keep the status, dates and next
action together. On phones, the page reserves space for the bottom navigation so it
doesn't cover a control when someone tabs through the list.

The Refcat references were Groupon's Categories and Crate & Barrel's Shop for labeled
category images, Klarna's Filtering Products for selected filters, and Mercury's Request
Detail for status placement. Shop and Selfridges informed the illustrated introduction.

CSS Modules keep layout rules beside each component. Shared colors, spacing and type
live in `src/app/globals.css`. Base UI handles dialog focus and keyboard interaction,
and local fonts keep the interface independent of a font service.
