"use client";
// Today's date on this device ("YYYY-MM-DD"), or null while the page is prerendered on the server,
// where "today" is unknown. Queries that need it wait ("skip") until it is known.
import { useSyncExternalStore } from "react";
import { localToday } from "@/lib/dates";

export function useToday(): string | null {
  return useSyncExternalStore(subscribeToNothing, localToday, () => null);
}

// The date is read again on every render, so no subscription is needed.
function subscribeToNothing() {
  return () => {};
}
