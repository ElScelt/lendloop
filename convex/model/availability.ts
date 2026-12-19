// Is a tool free today, and is it free for the dates someone wants? Both come from approved loans.
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { LIST_LIMIT } from "./constants";
import { rangesOverlap, type DayRange } from "./dates";

type DbCtx = Pick<QueryCtx, "db">;

export type Availability = { isAvailable: boolean; lentUntil: string | null };

export async function availabilityToday(
  ctx: DbCtx,
  toolId: Id<"tools">,
  today: string,
): Promise<Availability> {
  const loans = await approvedLoansOf(ctx, toolId);
  // An approved loan that has started and is not returned means the tool is out (also when overdue).
  const current = loans.find((loan) => loan.startDate <= today);
  return current
    ? { isAvailable: false, lentUntil: current.endDate }
    : { isAvailable: true, lentUntil: null };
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
