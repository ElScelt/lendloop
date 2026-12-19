"use client";
// What the automations did for this loan: the last n8n message and the last overdue reminder.
import { BellRing, Send, TriangleAlert } from "lucide-react";
import { useState } from "react";
import type { LoanView } from "@convex/model/loanViews";
import { timeAgo } from "@/lib/dates";
import styles from "./ActivityNote.module.css";

export function ActivityNote({ activity }: { activity: LoanView["activity"] }) {
  const [now] = useState(() => Date.now());
  const { lastNotification, lastReminderAt } = activity;

  return (
    <ul className={styles.activity} aria-label="Automation activity">
      {lastNotification?.status === "sent" && (
        <li>
          <Send aria-hidden /> Notified {timeAgo(lastNotification.updatedAt, now)}
        </li>
      )}
      {lastNotification?.status === "pending" && (
        <li>
          <Send aria-hidden /> Notification on its way
        </li>
      )}
      {lastNotification?.status === "failed" && (
        <li className={styles.warning}>
          <TriangleAlert aria-hidden /> Notification could not be sent
        </li>
      )}
      {lastReminderAt !== null && (
        <li>
          <BellRing aria-hidden /> Reminder sent {timeAgo(lastReminderAt, now)}
        </li>
      )}
    </ul>
  );
}
