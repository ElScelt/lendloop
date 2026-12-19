"use client";
// A list of loans with its loading and empty states.
import type { LoanView } from "@convex/model/loanViews";
import { useToday } from "@/client/hooks/useToday";
import { SKELETON_COUNT } from "@/lib/constants";
import { sortByUrgency, type LoanViewer } from "@/lib/loanStatus";
import { LoadingRegion, Skeleton } from "../ui/Skeleton";
import { LoanCard } from "./LoanCard";
import styles from "./LoanCard.module.css";

type Props = {
  loans: LoanView[] | undefined;
  viewer: LoanViewer | "admin";
  label: string;
  emptyState: React.ReactNode;
};

export function LoanList({ loans, viewer, label, emptyState }: Props) {
  const today = useToday();
  if (loans === undefined || today === null) return <LoanListSkeleton label={label} />;
  if (loans.length === 0) return emptyState;
  return (
    <ul className={styles.list} aria-label={label}>
      {sortByUrgency(loans, today).map((loan) => (
        <li key={loan.id}>
          <LoanCard loan={loan} viewer={viewer} today={today} />
        </li>
      ))}
    </ul>
  );
}

function LoanListSkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label}>
      <div className={styles.list}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <div key={index} className={styles.card}>
            <div className={styles.main}>
              <Skeleton width="6rem" height="0.75rem" />
              <Skeleton width="40%" height="1.5rem" />
              <Skeleton width="60%" />
            </div>
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}
