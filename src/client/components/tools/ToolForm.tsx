"use client";
// The form for listing a tool or editing a listing. The server checks the same rules again.
import { TEXT_LIMITS } from "@convex/model/constants";
import { TOOL_CATEGORIES, TOOL_CONDITIONS, type ToolInput } from "@convex/model/validators";
import { useRef, useState } from "react";
import { useFormError, type FormSubmit } from "@/client/hooks/useFormError";
import { Button } from "../ui/Button";
import { Select } from "../ui/Select";
import { TextField } from "../ui/TextField";
import dialogStyles from "../ui/Dialog.module.css";
import styles from "./ToolForm.module.css";

const CATEGORY_OPTIONS = TOOL_CATEGORIES.map((category) => ({ value: category, label: category }));
const CONDITION_OPTIONS = TOOL_CONDITIONS.map((condition) => ({ value: condition, label: condition }));

export const EMPTY_TOOL: ToolInput = {
  name: "",
  category: "Power tools",
  condition: "Good",
  description: "",
};

type Props = {
  initialValues: ToolInput;
  submitLabel: string;
  isPending: boolean;
  onSubmit: FormSubmit<ToolInput>;
  onCancel: () => void;
};

export function ToolForm({ initialValues, submitLabel, isPending, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState(initialValues);
  const [nameError, setNameError] = useState<string | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const update = (change: Partial<ToolInput>) => setValues((current) => ({ ...current, ...change }));

  const { message, alertRef, showError, clearError } = useFormError();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    clearError();
    if (values.name.trim() === "") {
      setNameError("Please give the tool a name.");
      nameInput.current?.focus(); // take keyboard and screen-reader users straight to the problem
      return;
    }
    setNameError(null);
    onSubmit(values, showError);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <TextField
        label="Name"
        value={values.name}
        maxLength={TEXT_LIMITS.toolName}
        error={nameError}
        inputRef={nameInput}
        hint="For example: Cordless drill"
        isRequired
        onChange={(name) => update({ name })}
      />
      <div className={styles.row}>
        <Select
          label="Category"
          value={values.category}
          options={CATEGORY_OPTIONS}
          onValueChange={(category) => update({ category })}
        />
        <Select
          label="Condition"
          value={values.condition}
          options={CONDITION_OPTIONS}
          onValueChange={(condition) => update({ condition })}
        />
      </div>
      <TextField
        label="Short description"
        value={values.description}
        maxLength={TEXT_LIMITS.toolDescription}
        hint="What's included, and anything a borrower should know."
        isMultiline
        onChange={(description) => update({ description })}
      />
      <div className={dialogStyles.actions}>
        <p role="alert" ref={alertRef} className={styles.failure}>
          {message}
        </p>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isPending={isPending} pendingLabel="Saving…">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
