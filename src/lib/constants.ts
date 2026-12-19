// UI-only constants: routes, navigation, status words and repeated text.
import type { DisplayStatus, LoanAction } from "./loanStatus";

export const ROUTES = {
  home: "/",
  tools: "/tools",
  myListings: "/my-listings",
  myRequests: "/my-requests",
  incoming: "/incoming",
  admin: "/admin",
} as const;

/** shortLabel is for the phone tab bar, where five items share 390px. */
export const NAV_ITEMS = [
  { href: ROUTES.tools, label: "Browse", shortLabel: "Browse" },
  { href: ROUTES.myListings, label: "My listings", shortLabel: "Listings" },
  { href: ROUTES.myRequests, label: "My requests", shortLabel: "Requests" },
  { href: ROUTES.incoming, label: "Incoming", shortLabel: "Incoming" },
] as const;

export const ADMIN_NAV_ITEM = { href: ROUTES.admin, label: "Admin", shortLabel: "Admin" } as const;

export const APP_NAME = "LendLoop";
export const TAGLINE = "Borrow it from next door.";

export const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again in a moment.";

export const STATUS_TEXT: Record<
  DisplayStatus,
  { label: string; tone: "neutral" | "good" | "warn" | "bad" }
> = {
  requested: { label: "Waiting for answer", tone: "warn" },
  approved: { label: "Lent out", tone: "good" },
  overdue: { label: "Overdue", tone: "bad" },
  declined: { label: "Declined", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  returned: { label: "Returned", tone: "neutral" },
};

export const ACTION_TEXT: Record<LoanAction, { label: string; pending: string; success: string }> = {
  approve: { label: "Approve", pending: "Approving…", success: "Request approved" },
  decline: { label: "Decline", pending: "Declining…", success: "Request declined" },
  cancel: { label: "Cancel request", pending: "Cancelling…", success: "Request cancelled" },
  markReturned: { label: "Mark returned", pending: "Saving…", success: "Marked as returned" },
};

/** How many placeholder cards or rows show while a list loads. */
export const SKELETON_COUNT = 4;
