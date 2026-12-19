"use client";
// Everyone who lends tools, with a button to give or take away the "Trusted lender" mark.
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { TrustedBadge } from "@/client/components/tools/TrustedBadge";
import { Button } from "@/client/components/ui/Button";
import { LoadingRegion, Skeleton } from "@/client/components/ui/Skeleton";
import { useMutationAction } from "@/client/hooks/useMutationAction";
import styles from "./AdminDashboard.module.css";

export function LendersTable() {
  const lenders = useQuery(api.admin.listLenders);
  if (lenders === undefined)
    return (
      <LoadingRegion label="Loading lenders">
        <Skeleton height="8rem" />
      </LoadingRegion>
    );
  if (lenders.length === 0) return <p className={styles.quiet}>Nobody has listed a tool yet.</p>;

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Tools</th>
          <th scope="col" className={styles.end}>
            Trusted lender
          </th>
        </tr>
      </thead>
      <tbody>
        {lenders.map((lender) => (
          <tr key={lender.id}>
            <td>{lender.name}</td>
            <td className={styles.number}>{lender.toolCount}</td>
            <td className={styles.end}>
              <TrustToggle userId={lender.id} name={lender.name} isTrusted={lender.isTrustedLender} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TrustToggle({ userId, name, isTrusted }: { userId: Id<"users">; name: string; isTrusted: boolean }) {
  const message = isTrusted ? `${name} is no longer marked trusted` : `${name} is now a trusted lender`;
  const { run, isPending } = useMutationAction(useMutation(api.admin.setTrustedLender), message);
  return (
    <span className={styles.toggle}>
      {isTrusted && <TrustedBadge />}
      <Button
        size="sm"
        variant={isTrusted ? "ghost" : "secondary"}
        isPending={isPending}
        pendingLabel="Saving…"
        onClick={() => run({ userId, isTrusted: !isTrusted })}
      >
        {isTrusted ? "Remove mark" : "Mark trusted"}
      </Button>
    </span>
  );
}
