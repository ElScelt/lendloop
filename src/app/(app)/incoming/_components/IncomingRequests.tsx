"use client";
// Requests from neighbors for my tools: approve or decline, then mark returned.
import { useQuery } from "convex/react";
import { HandHelping } from "lucide-react";
import Link from "next/link";
import { api } from "@convex/_generated/api";
import { PageHeader } from "@/client/components/layout/PageHeader";
import { LoanList } from "@/client/components/loans/LoanList";
import { buttonClassName } from "@/client/components/ui/Button";
import { EmptyState } from "@/client/components/ui/EmptyState";
import { ROUTES } from "@/lib/constants";

export function IncomingRequests() {
  const loans = useQuery(api.loans.listIncoming);
  return (
    <>
      <PageHeader
        title="Incoming requests"
        description="Neighbors who want to borrow your tools. Approve or decline, and mark tools returned when you get them back."
      />
      <LoanList
        loans={loans}
        viewer="lender"
        label="Requests for your tools"
        emptyState={
          <EmptyState
            icon={<HandHelping />}
            title="No requests yet"
            text="When a neighbor asks to borrow one of your tools, it shows up here."
            action={
              <Link href={ROUTES.myListings} className={buttonClassName("secondary")}>
                See my listings
              </Link>
            }
          />
        }
      />
    </>
  );
}
