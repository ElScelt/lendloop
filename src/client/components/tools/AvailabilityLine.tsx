// The deciding fact on a tool card, in plain words: "Free today", "Lent out · free from 23 Dec",
// or "Lent out · was due back 17 Dec" when the borrower is late.
import type { Availability } from "@convex/model/availability";
import { formatDay } from "@/lib/dates";
import styles from "./AvailabilityLine.module.css";

export function AvailabilityLine({ availability }: { availability: Availability }) {
  const { isAvailable, lentUntil, freeFrom } = availability;
  if (isAvailable || lentUntil === null) {
    return (
      <p className={styles.line} data-tone="free">
        Free today
      </p>
    );
  }
  return (
    <p className={styles.line} data-tone="out">
      Lent out · {freeFrom ? `free from ${formatDay(freeFrom)}` : `was due back ${formatDay(lentUntil)}`}
    </p>
  );
}
