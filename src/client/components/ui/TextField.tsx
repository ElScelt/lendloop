// A labelled text input or textarea with its hint, character count and error linked for screen readers.
import { useId } from "react";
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
  const id = useId();
  const messageId = `${id}-message`;
  const inputProps = {
    id,
    value,
    maxLength,
    required: isRequired,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": messageId,
    className: styles.input,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
  };

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {isMultiline ? (
        <textarea rows={3} {...inputProps} />
      ) : (
        <input type="text" ref={inputRef} {...inputProps} />
      )}
      <div id={messageId} className={styles.message}>
        <span className={error ? styles.error : undefined}>{error ?? hint}</span>
        <span className={styles.count}>
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  );
}
