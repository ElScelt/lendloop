"use client";
// "Borrow": pick a start and return date, then send the request to the lender.
import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutationAction } from "@/client/hooks/useMutationAction";
import { useToday } from "@/client/hooks/useToday";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { BorrowForm, type LoanDates } from "./BorrowForm";

type Props = { toolId: Id<"tools">; toolName: string; ownerName: string };

export function BorrowButton({ toolId, toolName, ownerName }: Props) {
  const [open, setOpen] = useState(false);
  const today = useToday();
  const requestLoan = useMutationAction(useMutation(api.loans.request), `Request sent to ${ownerName}`);

  async function sendRequest(dates: LoanDates) {
    const didSend = await requestLoan.run({ toolId, ...dates });
    if (didSend) setOpen(false);
  }

  return (
    <>
      <Button size="sm" variant="primary" onClick={() => setOpen(true)}>
        Borrow
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`Borrow ${toolName}`}
        description={`${ownerName} gets your request and can approve or decline it.`}
      >
        {today && (
          <BorrowForm
            today={today}
            isPending={requestLoan.isPending}
            onSubmit={sendRequest}
            onCancel={() => setOpen(false)}
          />
        )}
      </Dialog>
    </>
  );
}
