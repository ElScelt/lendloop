// The "Trusted lender" mark an admin can give to a reliable neighbor.
import { BadgeCheck } from "lucide-react";
import { Badge } from "../ui/Badge";

export function TrustedBadge() {
  return (
    <Badge tone="outline" icon={<BadgeCheck aria-hidden />}>
      Trusted lender
    </Badge>
  );
}
