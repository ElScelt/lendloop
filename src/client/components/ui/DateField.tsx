// A labelled native date picker (inside a Base UI Field): phones show their own calendar,
// keyboards can type the date. The form shows one shared message under both dates.
import { Field } from "@base-ui/react/field";
import styles from "./TextField.module.css";

type Props = {
  label: string;
  value: string;
  min: string;
  max?: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  describedBy?: string;
  inputRef?: React.Ref<HTMLInputElement>;
};

export function DateField(props: Props) {
  const { label, value, min, max, onChange, hasError, describedBy, inputRef } = props;
  return (
    <Field.Root className={styles.field} invalid={hasError}>
      <Field.Label className={styles.label}>{label}</Field.Label>
      <Field.Control
        ref={inputRef}
        type="date"
        className={styles.input}
        value={value}
        min={min}
        max={max}
        required
        aria-describedby={describedBy}
        onValueChange={onChange}
      />
    </Field.Root>
  );
}
