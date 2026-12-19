// A labelled native date picker: phones show their own calendar, keyboards can type the date.
import { useId } from "react";
import styles from "./TextField.module.css";

type Props = {
  label: string;
  value: string;
  min: string;
  max?: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  describedBy?: string;
};

export function DateField({ label, value, min, max, onChange, hasError, describedBy }: Props) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        id={id}
        type="date"
        className={styles.input}
        value={value}
        min={min}
        max={max}
        required
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
