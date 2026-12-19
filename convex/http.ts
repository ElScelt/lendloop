// HTTP endpoints for n8n. Each one: verify the signature, check the body, call one internal function.
import { httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";
import { HTTP_PATHS } from "./model/constants";
import { dayFromTimestamp } from "./model/dates";
import type { ReminderResult, listLoansToRemind } from "./model/reminders";
import { jsonResponse, parseJsonObject, readSignedBody } from "./model/signedRequests";

const STATUS_BY_RESULT: Record<ReminderResult, number> = {
  recorded: 200,
  duplicate: 200, // a retry is a success: the reminder is already saved
  invalid_key: 400,
  unknown_loan: 404,
};

const overdueLoans = httpAction(async (ctx, request) => {
  const signed = await readSignedBody(request);
  if (signed.response) return signed.response;

  const today = dayFromTimestamp(Date.now());
  type Page = Awaited<ReturnType<typeof listLoansToRemind>>;
  const loans: Page["loans"] = [];
  let cursor: string | null = null;
  do {
    const page: Page = await ctx.runQuery(internal.reminders.listOverdue, { today, cursor });
    loans.push(...page.loans);
    cursor = page.nextCursor;
  } while (cursor !== null);
  return jsonResponse(200, { today, loans });
});

const recordReminder = httpAction(async (ctx, request) => {
  const signed = await readSignedBody(request);
  if (signed.response) return signed.response;

  const payload = parseJsonObject(signed.body);
  const loanId = payload?.loanId;
  const reminderKey = payload?.reminderKey;
  if (typeof loanId !== "string" || typeof reminderKey !== "string") {
    return jsonResponse(400, { error: "Expected loanId and reminderKey" });
  }
  const result = await ctx.runMutation(internal.reminders.record, {
    loanId,
    reminderKey,
    sentAt: Date.now(),
  });
  return jsonResponse(STATUS_BY_RESULT[result], { result });
});

const methodNotAllowed = httpAction(async () => jsonResponse(405, { error: "Use POST" }));

const http = httpRouter();
http.route({ path: HTTP_PATHS.overdueLoans, method: "POST", handler: overdueLoans });
http.route({ path: HTTP_PATHS.reminders, method: "POST", handler: recordReminder });
for (const path of Object.values(HTTP_PATHS)) {
  http.route({ path, method: "GET", handler: methodNotAllowed });
}

export default http;
