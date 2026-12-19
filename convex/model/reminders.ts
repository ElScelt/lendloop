// Overdue reminders: which loans need one today, and recording each reminder exactly once.
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { DEFAULT_USER_NAME, OVERDUE_BATCH_LIMIT } from "./constants";
import { daysBetween, isValidDay } from "./dates";

export type ReminderResult = "recorded" | "duplicate" | "invalid_key" | "unknown_loan";

/** One reminder per loan per day. The same key on a retry means "already done". */
export function reminderKeyFor(loanId: string, day: string): string {
  return `${loanId}:${day}`;
}

/** Overdue loans that have not had a reminder today, with only what the message needs. */
export async function listLoansToRemind(ctx: Pick<QueryCtx, "db">, today: string, cursor: string | null) {
  const overdue = await ctx.db
    .query("loans")
    .withIndex("by_status_end", (q) => q.eq("status", "approved").lt("endDate", today))
    .paginate({ cursor, numItems: OVERDUE_BATCH_LIMIT });
  const toRemind = [];
  for (const loan of overdue.page) {
    const reminderKey = reminderKeyFor(loan._id, today);
    if (await findReminder(ctx, reminderKey)) continue;
    toRemind.push(await toReminderItem(ctx, loan, reminderKey, today));
  }
  return { loans: toRemind, nextCursor: overdue.isDone ? null : overdue.continueCursor };
}

export async function recordReminder(
  ctx: MutationCtx,
  { loanId, reminderKey, sentAt }: { loanId: string; reminderKey: string; sentAt: number },
): Promise<ReminderResult> {
  const id = ctx.db.normalizeId("loans", loanId);
  if (id === null || (await ctx.db.get("loans", id)) === null) return "unknown_loan";
  if (!isKeyForLoan(reminderKey, id)) return "invalid_key";
  if (await findReminder(ctx, reminderKey)) return "duplicate";

  await ctx.db.insert("reminders", { loanId: id, reminderKey, sentAt });
  return "recorded";
}

async function toReminderItem(
  ctx: Pick<QueryCtx, "db">,
  loan: Doc<"loans">,
  reminderKey: string,
  today: string,
) {
  const borrower = await ctx.db.get("users", loan.borrowerId);
  const lastReminder = await ctx.db
    .query("reminders")
    .withIndex("by_loan", (q) => q.eq("loanId", loan._id))
    .order("desc")
    .first();
  return {
    loanId: loan._id,
    toolName: loan.toolName,
    borrowerFirstName: borrower?.name ?? DEFAULT_USER_NAME,
    dueDate: loan.endDate,
    daysOverdue: daysBetween(loan.endDate, today),
    reminderKey,
    lastReminderAt: lastReminder?.sentAt ?? null,
  };
}

function findReminder(ctx: Pick<QueryCtx, "db">, reminderKey: string) {
  return ctx.db
    .query("reminders")
    .withIndex("by_key", (q) => q.eq("reminderKey", reminderKey))
    .unique();
}

function isKeyForLoan(reminderKey: string, loanId: Id<"loans">): boolean {
  const prefix = `${loanId}:`;
  return reminderKey.startsWith(prefix) && isValidDay(reminderKey.slice(prefix.length));
}
