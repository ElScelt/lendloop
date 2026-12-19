"use client";
// "Borrow": pick a start and return date, then send the request to the lender.
import { addDays } from "@convex/model/dates";
import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutationAction } from "@/client/hooks/useMutationAction";
import { useToday } from "@/client/hooks/useToday";
import { formatDay } from "@/lib/dates";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { BorrowForm, type LoanDates } from "./BorrowForm";

type Props = {
  toolId: Id<"tools">;
  toolName: string;
  ownerName: string;
  /** When the tool is lent out: the first free day, so the form starts there. */
  freeFrom: string | null;
};

export function BorrowButton({ toolId, toolName, ownerName, freeFrom }: Props) {
  const [open, setOpen] = useState(false);
  const today = useToday();
  const requestLoan = useMutationAction(useMutation(api.loans.request), `Request sent to ${ownerName}`);

  async function sendRequest(dates: LoanDates, showError: (message: string) => void) {
    const didSend = await requestLoan.run({ toolId, ...dates }, showError);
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
        description={
          freeFrom
            ? `It's lent out until ${formatDay(addDays(freeFrom, -1))}, so the dates start on the first free day. ${ownerName} can approve or decline.`
            : `${ownerName} gets your request and can approve or decline it.`
        }
      >
        {today && (
          <BorrowForm
            today={today}
            firstDay={freeFrom !== null && freeFrom > today ? freeFrom : today}
            isPending={requestLoan.isPending}
            onSubmit={sendRequest}
            onCancel={() => setOpen(false)}
          />
        )}
      </Dialog>
    </>
  );
}
