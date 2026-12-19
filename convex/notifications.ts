// Internal functions that deliver loan events to n8n, with retries and a recorded result.
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { NOTIFICATION_RETRY } from "./model/constants";
import { deliverToN8n } from "./model/delivery";
import { notificationSources, type LoanEvent } from "./model/notifications";
import type { NotificationStatus } from "./model/validators";

export const send = internalAction({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, { notificationId }) => {
    const event: LoanEvent | string | null = await ctx.runQuery(internal.notifications.getPendingEvent, {
      notificationId,
    });
    if (event === null) return; // already sent or given up

    const outcome =
      typeof event === "string"
        ? { isDelivered: false, canRetry: false, error: event }
        : await deliverToN8n(event.eventId, event, Date.now());
    await ctx.runMutation(internal.notifications.recordAttempt, { notificationId, ...outcome });
  },
});

export const getPendingEvent = internalQuery({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, { notificationId }) => {
    const notification = await ctx.db.get("notifications", notificationId);
    if (notification?.status !== "pending") return null;
    const sources = await notificationSources(ctx, notification.loanId);
    if (typeof sources === "string") return sources;
    return notification.event ?? "Missing original notification snapshot";
  },
});

/** Records one delivery attempt. Schedules the next retry, or marks the event failed for good. */
export const recordAttempt = internalMutation({
  args: {
    notificationId: v.id("notifications"),
    isDelivered: v.boolean(),
    canRetry: v.boolean(),
    error: v.optional(v.string()),
  },
  handler: async (ctx, { notificationId, isDelivered, canRetry, error }) => {
    const notification = await ctx.db.get("notifications", notificationId);
    if (notification === null) return;
    const attempts = notification.attempts + 1;
    const retryDelay = canRetry ? NOTIFICATION_RETRY.delaysMs[attempts - 1] : undefined;
    const status = statusAfterAttempt(isDelivered, retryDelay);

    await ctx.db.patch("notifications", notificationId, {
      status,
      attempts,
      lastError: error,
      updatedAt: Date.now(),
    });
    if (status === "pending" && retryDelay !== undefined) {
      await ctx.scheduler.runAfter(retryDelay, internal.notifications.send, { notificationId });
    }
    if (status === "failed") console.error(`n8n event ${notification.eventId} failed for good: ${error}`);
  },
});

/** Sent if delivered; still pending if another try is planned; otherwise failed for good. */
function statusAfterAttempt(isDelivered: boolean, retryDelay: number | undefined): NotificationStatus {
  if (isDelivered) return "sent";
  if (retryDelay !== undefined) return "pending";
  return "failed";
}
