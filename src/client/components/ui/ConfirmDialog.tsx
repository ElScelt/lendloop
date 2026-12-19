"use client";
// Asks "are you sure?" before something that can't be undone, like removing a listing.
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useState } from "react";
import { Button } from "./Button";
import styles from "./Dialog.module.css";

type Props = {
  trigger: React.ReactElement;
  title: string;
  description: string;
  confirmLabel: string;
  /** Says what keeping things as they are means, e.g. "Keep listing" (not a vague "Cancel"). */
  cancelLabel: string;
  pendingLabel: string;
  /** Returns true when the action worked, so the dialog can close. */
  onConfirm: () => Promise<boolean>;
};

export function ConfirmDialog(props: Props) {
  const { trigger, title, description, confirmLabel, cancelLabel, pendingLabel, onConfirm } = props;
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function confirm() {
    setIsPending(true);
    const didSucceed = await onConfirm();
    setIsPending(false);
    if (didSucceed) setOpen(false);
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={(isOpen) => setOpen(isOpen)}>
      <AlertDialog.Trigger render={trigger} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={styles.backdrop} />
        <AlertDialog.Popup className={styles.popup}>
          <AlertDialog.Title className={styles.title}>{title}</AlertDialog.Title>
          <AlertDialog.Description className={styles.description}>{description}</AlertDialog.Description>
          <div className={styles.actions}>
            {/* First in order, so focus starts on the safe choice and Enter never deletes by accident. */}
            <AlertDialog.Close render={<Button variant="secondary" />}>{cancelLabel}</AlertDialog.Close>
            <Button variant="danger" isPending={isPending} pendingLabel={pendingLabel} onClick={confirm}>
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
