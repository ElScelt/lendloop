// Loan events for n8n: queue one per status change and build its minimal, signed-ready payload.
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { LoanStatus } from "./validators";

/** Who should hear about each status: the lender about new and cancelled requests, else the borrower. */
const RECIPIENT_BY_STATUS: Record<LoanStatus, "lender" | "borrower"> = {
  requested: "lender",
  cancelled: "lender",
  approved: "borrower",
  declined: "borrower",
  returned: "borrower",
};

export type LoanEvent = NonNullable<Doc<"notifications">["event"]>;

export async function notificationSources(ctx: Pick<QueryCtx, "db">, loanId: Id<"loans">) {
  const loan = await ctx.db.get("loans", loanId);
  if (!loan) return "Missing loan";
  const lender = await ctx.db.get("users", loan.lenderId);
  const borrower = await ctx.db.get("users", loan.borrowerId);
  if (!lender || !borrower) return "Missing loan participant";
  return { loan, lender, borrower };
}

/** Saves the event and schedules delivery in the same transaction as the change itself,
 * so an event goes out only if the change was saved. */
export async function queueLoanNotification(ctx: MutationCtx, loanId: Id<"loans">, status: LoanStatus) {
  const eventId = `${loanId}:${status}`;
  const existing = await ctx.db
    .query("notifications")
    .withIndex("by_event", (q) => q.eq("eventId", eventId))
    .unique();
  if (existing) return;

  const sources = await notificationSources(ctx, loanId);
  const event =
    typeof sources === "string"
      ? undefined
      : buildLoanEvent(eventId, sources.loan, sources.lender, sources.borrower);
  const notificationId = await ctx.db.insert("notifications", {
    eventId,
    loanId,
    event,
    status: "pending",
    attempts: 0,
    updatedAt: Date.now(),
  });
  await ctx.scheduler.runAfter(0, internal.notifications.send, { notificationId });
}

/** Only what a message needs: first names, the tool and the dates. No emails, no account ids. */
function buildLoanEvent(eventId: string, loan: Doc<"loans">, lender: Doc<"users">, borrower: Doc<"users">) {
  const recipientRole = RECIPIENT_BY_STATUS[loan.status];
  const [recipient, otherPerson] = recipientRole === "lender" ? [lender, borrower] : [borrower, lender];
  return {
    eventId,
    type: `loan.${loan.status}`,
    loan: {
      id: loan._id,
      toolName: loan.toolName,
      startDate: loan.startDate,
      endDate: loan.endDate,
      status: loan.status,
    },
    recipient: { role: recipientRole, firstName: recipient.name },
    otherPerson: { firstName: otherPerson.name },
  };
}
