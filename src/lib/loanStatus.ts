// Which buttons each person sees on a loan, and the status words shown to them.
import type { LoanStatus } from "@convex/model/validators";

export type LoanViewer = "lender" | "borrower";
export type LoanAction = "approve" | "decline" | "cancel" | "markReturned";
export type DisplayStatus = LoanStatus | "overdue";

// Mirrors the server rules in convex/model/loans.ts. The server still checks every action.
const ACTIONS: Record<LoanViewer, Partial<Record<LoanStatus, LoanAction[]>>> = {
  lender: { requested: ["approve", "decline"], approved: ["markReturned"] },
  borrower: { requested: ["cancel"] },
};

export function actionsFor(status: LoanStatus, viewer: LoanViewer): LoanAction[] {
  return ACTIONS[viewer][status] ?? [];
}

/** An approved loan past its return date is shown as overdue (the stored status stays "approved"). */
export function displayStatus(loan: { status: LoanStatus; endDate: string }, today: string): DisplayStatus {
  return loan.status === "approved" && loan.endDate < today ? "overdue" : loan.status;
}

/** Lower number = shown higher: what needs someone's attention comes first. */
const URGENCY: Record<DisplayStatus, number> = {
  requested: 0,
  overdue: 1,
  approved: 2,
  returned: 3,
  declined: 3,
  cancelled: 3,
};

/** Keeps the newest-first order inside each group (the sort is stable). */
export function sortByUrgency<Loan extends { status: LoanStatus; endDate: string }>(
  loans: readonly Loan[],
  today: string,
): Loan[] {
  return [...loans].sort((a, b) => URGENCY[displayStatus(a, today)] - URGENCY[displayStatus(b, today)]);
}
