# Interaction review

## Keep

Keep the five labeled destinations on phones. The admin screen pairs trust switches with explicit status text, and loan rows distinguish failed delivery from the loan decision.

## Findings

1. **S1 · Observed · Filter context disappears on entry.** In [Garden](../evidence/before-tools-filter-phone.png) the selected name fades after its first letter. In [Other](../evidence/before-tools-none-phone.png) the selection is completely offscreen and the only action inside the result is to list a tool. A borrower following a category link cannot tell which collection is empty. Show the selected category in a phone select or results heading. Offer “Show all tools” in the filtered empty state.
2. **S2 · Observed · The removal label falls outside the table.** [Admin at 390px](../evidence/before-admin-default-phone.png) shows only the trash icon against the edge. A moderator must pan to read the action. Stack the lender and request count under each listing name on phones and leave room for the whole removal control.
3. **S2 · Observed · Recovery speaks to developers.** [Connection failure](../evidence/before-tools-offline-phone.png) directs a neighbor to inspect Clerk, Convex and the README. A neighbor cannot change this configuration. Offer a working “Reload” button with plain-language guidance if it fails again.

## Limits

Reviewed synthetic Chromium captures using UI UX Pro Max guidance on error recovery and feedback. Live identity provider behavior and physical touch interactions were outside this review.
