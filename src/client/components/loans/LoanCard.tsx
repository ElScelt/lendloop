"use client";
// One borrow request or loan, as the lender, the borrower or an admin sees it.
import type { LoanView } from "@convex/model/loanViews";
import { formatDayRange } from "@/lib/dates";
import { actionsFor, type LoanViewer } from "@/lib/loanStatus";
import { CategoryIcon } from "../tools/CategoryIcon";
import { TrustedBadge } from "../tools/TrustedBadge";
import { ActivityNote } from "./ActivityNote";
import { LoanActionButton } from "./LoanActionButton";
import { LoanStatusBadge } from "./LoanStatusBadge";
import styles from "./LoanCard.module.css";

type Props = { loan: LoanView; viewer: LoanViewer | "admin"; today: string };

export function LoanCard({ loan, viewer, today }: Props) {
  const Heading = viewer === "admin" ? "h3" : "h2";
  const actions = viewer === "admin" ? [] : actionsFor(loan.status, viewer);
  return (
    <article className={styles.card}>
      <div className={styles.title}>
        <p className={styles.category}>
          <CategoryIcon category={loan.toolCategory} className={styles.icon} />
          {loan.toolCategory}
        </p>
        <Heading className={styles.tool}>{loan.toolName}</Heading>
      </div>
      <div className={styles.status}>
        <LoanStatusBadge status={loan.status} endDate={loan.endDate} today={today} />
      </div>
      <p className={styles.people}>
        <PeopleLine loan={loan} viewer={viewer} />
        {viewer === "borrower" && loan.isTrustedLender && <TrustedBadge />}
      </p>
      <p className={styles.dates}>{formatDayRange(loan.startDate, loan.endDate)}</p>
      <ActivityNote activity={loan.activity} />
      {actions.length > 0 && (
        <div className={styles.actions}>
          {actions.map((action) => (
            <LoanActionButton key={action} action={action} loanId={loan.id} />
          ))}
        </div>
      )}
    </article>
  );
}

function PeopleLine({ loan, viewer }: Pick<Props, "loan" | "viewer">) {
  if (viewer === "lender") return <span>Requested by {loan.borrowerName}</span>;
  if (viewer === "borrower") return <span>From {loan.lenderName}</span>;
  return (
    <span>
      {loan.lenderName} lends to {loan.borrowerName}
    </span>
  );
}
