"use client";
// Start and return dates, checked with the same rules the server uses (convex/model/loanRules.ts).
import { MAX_LOAN_DAYS } from "@convex/model/constants";
import { addDays, type DayRange } from "@convex/model/dates";
import { checkLoanDates } from "@convex/model/loanRules";
import { useId, useState } from "react";
import { Button } from "../ui/Button";
import { DateField } from "../ui/DateField";
import dialogStyles from "../ui/Dialog.module.css";
import styles from "./ToolForm.module.css";

export type LoanDates = DayRange;

/** The return date a request starts with: two days after the start. */
const DEFAULT_LOAN_LENGTH_DAYS = 2;

type Props = {
  today: string;
  isPending: boolean;
  onSubmit: (dates: LoanDates) => void;
  onCancel: () => void;
};

export function BorrowForm({ today, isPending, onSubmit, onCancel }: Props) {
  const errorId = useId();
  const [dates, setDates] = useState({ startDate: today, endDate: addDays(today, DEFAULT_LOAN_LENGTH_DAYS) });
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = checkLoanDates(dates, today);
    setError(problem);
    if (problem === null) onSubmit(dates);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.row}>
        <DateField
          label="From"
          value={dates.startDate}
          min={today}
          hasError={error !== null}
          describedBy={errorId}
          onChange={(startDate) => setDates((current) => ({ ...current, startDate }))}
        />
        <DateField
          label="Return by"
          value={dates.endDate}
          min={dates.startDate}
          max={addDays(dates.startDate, MAX_LOAN_DAYS - 1)}
          hasError={error !== null}
          describedBy={errorId}
          onChange={(endDate) => setDates((current) => ({ ...current, endDate }))}
        />
      </div>
      <p id={errorId} className={styles.error} role={error ? "alert" : undefined}>
        {error ?? `You can borrow for up to ${MAX_LOAN_DAYS} days.`}
      </p>
      <div className={dialogStyles.actions}>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isPending={isPending} pendingLabel="Sending…">
          Send request
        </Button>
      </div>
    </form>
  );
}
