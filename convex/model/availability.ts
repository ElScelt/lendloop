// Is a tool free today, and is it free for the dates someone wants? Both come from approved loans.
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { LIST_LIMIT } from "./constants";
import { addDays, rangesOverlap, type DayRange } from "./dates";

type DbCtx = Pick<QueryCtx, "db">;

/**
 * isAvailable: nobody has it today. lentUntil: the return date of the loan running now.
 * freeFrom: the first day from today with no approved loan, so a borrower knows when to ask for;
 * null when the tool is free today, or when it is overdue (nobody knows when it comes back).
 */
export type Availability = { isAvailable: boolean; lentUntil: string | null; freeFrom: string | null };

export async function availabilityToday(
  ctx: DbCtx,
  toolId: Id<"tools">,
  today: string,
): Promise<Availability> {
  const loans = await approvedLoansOf(ctx, toolId);
  // An approved loan that has started and is not returned means the tool is out (also when overdue).
  const current = loans.find((loan) => loan.startDate <= today);
  if (!current) return { isAvailable: true, lentUntil: null, freeFrom: null };
  const isOverdue = current.endDate < today;
  return {
    isAvailable: false,
    lentUntil: current.endDate,
    freeFrom: isOverdue ? null : firstFreeDay(loans, today),
  };
}

/** The first day on or after `from` that no loan covers. Loans can follow each other back to back. */
export function firstFreeDay(loans: DayRange[], from: string): string {
  let day = from;
  for (let covering = coveringLoan(loans, day); covering; covering = coveringLoan(loans, day)) {
    day = addDays(covering.endDate, 1);
  }
  return day;
}

function coveringLoan(loans: DayRange[], day: string): DayRange | undefined {
  return loans.find((loan) => loan.startDate <= day && day <= loan.endDate);
}

export async function findOverlappingLoan(
  ctx: DbCtx,
  toolId: Id<"tools">,
  dates: DayRange,
): Promise<Doc<"loans"> | null> {
  const loans = await approvedLoansOf(ctx, toolId);
  return loans.find((loan) => rangesOverlap(loan, dates)) ?? null;
}

function approvedLoansOf(ctx: DbCtx, toolId: Id<"tools">) {
  return ctx.db
    .query("loans")
    .withIndex("by_tool_status", (q) => q.eq("toolId", toolId).eq("status", "approved"))
    .take(LIST_LIMIT);
}
