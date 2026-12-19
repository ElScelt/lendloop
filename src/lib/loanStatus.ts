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
