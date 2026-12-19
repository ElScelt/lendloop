// "Free today" or "Out until 21 Dec", from the availability the server worked out.
import type { Availability } from "@convex/model/availability";
import { formatDay } from "@/lib/dates";
import { Badge } from "../ui/Badge";

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  if (availability.isAvailable || availability.lentUntil === null)
    return <Badge tone="good">Free today</Badge>;
  return <Badge tone="warn">Out until {formatDay(availability.lentUntil)}</Badge>;
}
