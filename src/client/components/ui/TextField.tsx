// A labelled text input or textarea (Base UI Field). Field links the label, hint and error to the
// input for screen readers, and marks the whole field invalid so the error styling stays in one place.
import { Field } from "@base-ui/react/field";
import { CircleAlert } from "lucide-react";
import styles from "./TextField.module.css";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  error?: string | null;
  hint?: string;
  isMultiline?: boolean;
  isRequired?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
};

export function TextField(props: Props) {
  const { label, value, onChange, maxLength, error, hint, isMultiline, isRequired, inputRef } = props;
  return (
    <Field.Root className={styles.field} invalid={Boolean(error)}>
      <Field.Label className={styles.label}>{label}</Field.Label>
      <Field.Control
        ref={isMultiline ? undefined : inputRef}
        render={isMultiline ? <textarea rows={3} /> : undefined}
        className={styles.input}
        value={value}
        maxLength={maxLength}
        required={isRequired}
        onValueChange={onChange}
      />
      <div className={styles.message}>
        {error ? (
          <Field.Error className={styles.error} match>
            <CircleAlert aria-hidden />
            {error}
          </Field.Error>
        ) : (
          hint && <Field.Description>{hint}</Field.Description>
        )}
        {/* The browser already stops at the limit, so the count is a visual aid only. */}
        <span className={styles.count} aria-hidden>
          {value.length}/{maxLength}
        </span>
      </div>
    </Field.Root>
  );
}
