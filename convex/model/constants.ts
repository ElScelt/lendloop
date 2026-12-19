// Shared constants for the backend and the UI: one place for every limit, list and name.

// The category, condition, status and role lists live in ./validators.ts, as validators,
// so the database checks and the TypeScript types come from the same list.

export const TEXT_LIMITS = {
  toolName: 60,
  toolDescription: 280,
  userName: 40,
} as const;

/** Longest borrow period a neighbor can ask for, in days. */
export const MAX_LOAN_DAYS = 30;

/** Upper bound for list queries, so a read never grows without limit. */
export const LIST_LIMIT = 200;

/** Fallback first name when the sign-in provider gives none. */
export const DEFAULT_USER_NAME = "Neighbor";

export const WEBHOOK = {
  headers: {
    timestamp: "x-lendloop-timestamp",
    eventId: "x-lendloop-event-id",
    signature: "x-lendloop-signature",
  },
  signaturePrefix: "sha256=",
  /** How far a signed timestamp may be from "now" before we reject it (replay protection). */
  maxAgeSeconds: 5 * 60,
  maxBodyBytes: 64 * 1024,
} as const;

export const NOTIFICATION_RETRY = {
  /** Wait before each retry after a failed attempt: 10 s, 1 min, 5 min. */
  delaysMs: [10_000, 60_000, 300_000],
  requestTimeoutMs: 10_000,
} as const;

/** How many overdue loans one n8n run receives at most. */
export const OVERDUE_BATCH_LIMIT = 100;

export const ENV = {
  n8nWebhookUrl: "N8N_WEBHOOK_URL",
  n8nWebhookSecret: "N8N_WEBHOOK_SECRET",
  convexWebhookSecret: "CONVEX_WEBHOOK_SECRET",
  clerkIssuerDomain: "CLERK_JWT_ISSUER_DOMAIN",
} as const;

export const HTTP_PATHS = {
  overdueLoans: "/n8n/overdue-loans",
  reminders: "/n8n/reminders",
} as const;
