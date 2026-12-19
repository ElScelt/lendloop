"use client";
// Start and return dates, checked with the same rules the server uses (convex/model/loanRules.ts).
import { MAX_LOAN_DAYS } from "@convex/model/constants";
import { addDays, daysBetween, type DayRange } from "@convex/model/dates";
import { checkLoanDates } from "@convex/model/loanRules";
import { useId, useRef, useState } from "react";
import { formatDayRange } from "@/lib/dates";
import { useFormError, type FormSubmit } from "@/client/hooks/useFormError";
import { Button } from "../ui/Button";
import { DateField } from "../ui/DateField";
import dialogStyles from "../ui/Dialog.module.css";
import styles from "./ToolForm.module.css";

export type LoanDates = DayRange;

/** The return date a request starts with: two days after the start. */
const DEFAULT_LOAN_LENGTH_DAYS = 2;

type Props = {
  today: string;
  /** The start date the form opens with: today, or the first free day of a lent-out tool. */
  firstDay: string;
  isPending: boolean;
  onSubmit: FormSubmit<LoanDates>;
  onCancel: () => void;
};

export function BorrowForm({ today, firstDay, isPending, onSubmit, onCancel }: Props) {
  const errorId = useId();
  const [dates, setDates] = useState({
    startDate: firstDay,
    endDate: addDays(firstDay, DEFAULT_LOAN_LENGTH_DAYS),
  });
  const [error, setError] = useState<string | null>(null);
  const startInput = useRef<HTMLInputElement>(null);

  const { message, alertRef, showError, clearError } = useFormError();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    clearError();
    const problem = checkLoanDates(dates, today);
    setError(problem);
    if (problem === null) onSubmit(dates, showError);
    else startInput.current?.focus();
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.row}>
        <DateField
          inputRef={startInput}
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
      <p id={errorId} className={styles.dateMessage} role={error ? "alert" : undefined}>
        {error ?? <DatesSummary dates={dates} today={today} />}
      </p>
      <div className={dialogStyles.actions}>
        <p role="alert" ref={alertRef} className={styles.failure}>
          {message}
        </p>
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

/** While the dates are fine, says how long the loan is, so nobody has to count days. */
function DatesSummary({ dates, today }: { dates: LoanDates; today: string }) {
  const limit = `You can borrow for up to ${MAX_LOAN_DAYS} days.`;
  if (checkLoanDates(dates, today) !== null) return limit;
  const days = daysBetween(dates.startDate, dates.endDate) + 1;
  return (
    <>
      <strong className={styles.length}>
        {days} {days === 1 ? "day" : "days"}
      </strong>{" "}
      · {formatDayRange(dates.startDate, dates.endDate)}. {limit}
    </>
  );
}
