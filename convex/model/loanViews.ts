// What the loan lists show: names, dates, status and the latest automation activity (bonus).
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { DEFAULT_USER_NAME } from "./constants";

type DbCtx = Pick<QueryCtx, "db">;

export async function toLoanView(ctx: DbCtx, loan: Doc<"loans">) {
  const lender = await ctx.db.get("users", loan.lenderId);
  const borrower = await ctx.db.get("users", loan.borrowerId);
  return {
    id: loan._id,
    toolName: loan.toolName,
    toolCategory: loan.toolCategory,
    startDate: loan.startDate,
    endDate: loan.endDate,
    status: loan.status,
    requestedAt: loan._creationTime,
    lenderName: lender?.name ?? DEFAULT_USER_NAME,
    isTrustedLender: lender?.isTrustedLender ?? false,
    borrowerName: borrower?.name ?? DEFAULT_USER_NAME,
    activity: await latestActivity(ctx, loan),
  };
}

export type LoanView = Awaited<ReturnType<typeof toLoanView>>;

/** The newest reminder and the newest n8n message for a loan, so people see the automation work. */
async function latestActivity(ctx: DbCtx, loan: Doc<"loans">) {
  const lastReminder = await ctx.db
    .query("reminders")
    .withIndex("by_loan", (q) => q.eq("loanId", loan._id))
    .order("desc")
    .first();
  const lastNotification = await ctx.db
    .query("notifications")
    .withIndex("by_loan", (q) => q.eq("loanId", loan._id))
    .order("desc")
    .first();
  return {
    lastReminderAt: lastReminder?.sentAt ?? null,
    lastNotification: lastNotification
      ? { status: lastNotification.status, updatedAt: lastNotification.updatedAt }
      : null,
  };
}
