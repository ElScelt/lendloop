"use client";
// Admin view: mark trusted lenders and see every loan. The server checks the admin role
// in every function; this screen only hides itself from non-admins for a friendlier message.
import { useQuery } from "convex/react";
import { ShieldAlert } from "lucide-react";
import { api } from "@convex/_generated/api";
import { PageHeader } from "@/client/components/layout/PageHeader";
import { LoanList } from "@/client/components/loans/LoanList";
import { EmptyState } from "@/client/components/ui/EmptyState";
import { LoadingRegion, Skeleton } from "@/client/components/ui/Skeleton";
import { LendersTable } from "./LendersTable";
import { ListingsTable } from "./ListingsTable";
import styles from "./AdminDashboard.module.css";

export function AdminDashboard() {
  const me = useQuery(api.users.current);
  if (me === undefined)
    return (
      <LoadingRegion label="Loading">
        <Skeleton width="12rem" height="2rem" />
      </LoadingRegion>
    );
  if (me?.role !== "admin") {
    return (
      <EmptyState
        heading="h1"
        icon={<ShieldAlert />}
        title="Admins only"
        text="This page is for neighborhood admins."
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Admin"
        description="Remove listings that break the rules, mark reliable lenders as trusted, and keep an eye on every loan."
      />
      <section className={styles.section} aria-labelledby="listings-heading">
        <h2 id="listings-heading" className={styles.heading}>
          Listings
        </h2>
        <ListingsTable />
      </section>
      <section className={styles.section} aria-labelledby="lenders-heading">
        <h2 id="lenders-heading" className={styles.heading}>
          Lenders
        </h2>
        <LendersTable />
      </section>
      <section className={styles.section} aria-labelledby="loans-heading">
        <h2 id="loans-heading" className={styles.heading}>
          All loans
        </h2>
        <AllLoans />
      </section>
    </>
  );
}

function AllLoans() {
  const loans = useQuery(api.admin.listAllLoans);
  return (
    <LoanList
      loans={loans}
      viewer="admin"
      label="All loans"
      emptyState={<p className={styles.quiet}>No loans yet.</p>}
    />
  );
}
