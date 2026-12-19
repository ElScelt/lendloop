// The rules of a loan's life: which status changes are allowed, valid dates, and overdue.
import { MAX_LOAN_DAYS } from "./constants";
import { daysBetween, isValidDay, type DayRange } from "./dates";
import type { LoanStatus } from "./validators";

const ALLOWED_NEXT_STATUSES: Record<LoanStatus, readonly LoanStatus[]> = {
  requested: ["approved", "declined", "cancelled"],
  approved: ["returned"],
  declined: [],
  cancelled: [],
  returned: [],
};

export function canChangeStatus(from: LoanStatus, to: LoanStatus): boolean {
  return ALLOWED_NEXT_STATUSES[from].includes(to);
}

/** Returns a message for the borrower when the dates are not allowed, or null when they are fine. */
export function checkLoanDates(dates: DayRange, today: string): string | null {
  if (!isValidDay(dates.startDate) || !isValidDay(dates.endDate)) {
    return "Please pick a real date for both days.";
  }
  if (dates.startDate < today) return "The start date can't be in the past.";
  if (dates.endDate < dates.startDate) return "The return date must be on or after the start date.";
  if (daysBetween(dates.startDate, dates.endDate) + 1 > MAX_LOAN_DAYS) {
    return `You can borrow a tool for at most ${MAX_LOAN_DAYS} days.`;
  }
  return null;
}

/** A loan is overdue from the day after its return date until it is marked returned. */
export function isOverdue(loan: { status: LoanStatus; endDate: string }, today: string): boolean {
  return loan.status === "approved" && loan.endDate < today;
}
