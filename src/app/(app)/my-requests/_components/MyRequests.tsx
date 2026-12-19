"use client";
// Tools I asked to borrow, newest first. I can cancel a request that is still waiting.
import { useQuery } from "convex/react";
import { Inbox } from "lucide-react";
import Link from "next/link";
import { api } from "@convex/_generated/api";
import { PageHeader } from "@/client/components/layout/PageHeader";
import { LoanList } from "@/client/components/loans/LoanList";
import { buttonClassName } from "@/client/components/ui/Button";
import { EmptyState } from "@/client/components/ui/EmptyState";
import { ROUTES } from "@/lib/constants";

export function MyRequests() {
  const loans = useQuery(api.loans.listMyRequests);
  return (
    <>
      <PageHeader
        title="My requests"
        description="Tools you asked to borrow. You'll see here when a lender answers."
      />
      <LoanList
        loans={loans}
        viewer="borrower"
        label="Your borrow requests"
        emptyState={
          <EmptyState
            icon={<Inbox />}
            title="You haven't asked for anything yet"
            text="Find a tool on the board and ask for the days you need it."
            action={
              <Link href={ROUTES.tools} className={buttonClassName("primary")}>
                Browse tools
              </Link>
            }
          />
        }
      />
    </>
  );
}
