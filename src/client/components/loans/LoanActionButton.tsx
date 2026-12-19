"use client";
// One loan button (approve, decline, cancel, mark returned). The list updates at once (optimistic);
// if the server refuses, the change rolls back and a toast explains why.
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { LoanStatus } from "@convex/model/validators";
import { setLoanStatusOptimistically } from "@/client/hooks/optimisticLoanStatus";
import { useMutationAction } from "@/client/hooks/useMutationAction";
import { ACTION_TEXT } from "@/lib/constants";
import type { LoanAction } from "@/lib/loanStatus";
import { Button } from "../ui/Button";

const MUTATIONS = {
  approve: api.loans.approve,
  decline: api.loans.decline,
  cancel: api.loans.cancel,
  markReturned: api.loans.markReturned,
} as const;

const RESULTING_STATUS: Record<LoanAction, LoanStatus> = {
  approve: "approved",
  decline: "declined",
  cancel: "cancelled",
  markReturned: "returned",
};

export function LoanActionButton({ action, loanId }: { action: LoanAction; loanId: Id<"loans"> }) {
  const text = ACTION_TEXT[action];
  const mutation = useMutation(MUTATIONS[action]).withOptimisticUpdate(
    setLoanStatusOptimistically(RESULTING_STATUS[action]),
  );
  const { run, isPending } = useMutationAction(mutation, text.success);

  return (
    <Button
      size="sm"
      variant={action === "approve" || action === "markReturned" ? "primary" : "secondary"}
      isPending={isPending}
      pendingLabel={text.pending}
      onClick={() => run({ loanId })}
    >
      {text.label}
    </Button>
  );
}
