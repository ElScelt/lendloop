"use client";
// Show a failed save beside the submit button, or notify the user if the dialog has closed.
import { useRef, useState } from "react";
import { useNotify } from "./useNotify";

export type FormSubmit<Values> = (values: Values, showError: (message: string) => void) => void;

export function useFormError() {
  const [message, setMessage] = useState("");
  const alertRef = useRef<HTMLParagraphElement>(null);
  const notify = useNotify();

  function showError(text: string) {
    if (!alertRef.current) {
      notify.error(text);
      return;
    }
    setMessage(text);
  }

  return { message, alertRef, showError, clearError: () => setMessage("") };
}
