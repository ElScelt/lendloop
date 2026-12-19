// Optimistic update for loan buttons: the list changes at once. If the server says no,
// Convex drops this local change by itself and the real status comes back.
import type { OptimisticLocalStore } from "convex/browser";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { LoanStatus } from "@convex/model/validators";

const LOAN_LISTS = [api.loans.listIncoming, api.loans.listMyRequests] as const;

export function setLoanStatusOptimistically(status: LoanStatus) {
  return (store: OptimisticLocalStore, { loanId }: { loanId: Id<"loans"> }) => {
    for (const list of LOAN_LISTS) {
      const loans = store.getQuery(list, {});
      if (loans === undefined) continue;
      store.setQuery(
        list,
        {},
        loans.map((loan) => (loan.id === loanId ? { ...loan, status } : loan)),
      );
    }
  };
}
