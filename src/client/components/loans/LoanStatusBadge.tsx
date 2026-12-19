// The status of a loan in everyday words ("Waiting for answer", "Overdue").
import type { LoanStatus } from "@convex/model/validators";
import { STATUS_TEXT } from "@/lib/constants";
import { displayStatus } from "@/lib/loanStatus";
import { Badge } from "../ui/Badge";

export function LoanStatusBadge({
  status,
  endDate,
  today,
}: {
  status: LoanStatus;
  endDate: string;
  today: string;
}) {
  const text = STATUS_TEXT[displayStatus({ status, endDate }, today)];
  return <Badge tone={text.tone}>{text.label}</Badge>;
}
