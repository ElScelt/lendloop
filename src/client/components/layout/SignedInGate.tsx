"use client";
// Renders the signed-in pages only after Convex knows the user, so no query runs too early.
import { RefreshCw } from "lucide-react";
import { useStoreUserOnSignIn } from "@/client/hooks/useStoreUserOnSignIn";
import { GENERIC_ERROR_MESSAGE } from "@/lib/constants";
import { EmptyState } from "../ui/EmptyState";
import { LoadingRegion, Skeleton } from "../ui/Skeleton";
import styles from "./SignedInGate.module.css";

const NOT_CONNECTED_MESSAGE =
  "You're signed in, but the database didn't accept the sign-in. Reload the page; if it keeps happening, check the Clerk and Convex setup in the README.";

export function SignedInGate({ children }: { children: React.ReactNode }) {
  const status = useStoreUserOnSignIn();
  if (status === "ready") return children;
  if (status === "loading") return <AccountSkeleton />;
  const text = status === "notConnected" ? NOT_CONNECTED_MESSAGE : GENERIC_ERROR_MESSAGE;
  return <EmptyState tone="error" icon={<RefreshCw />} title="We couldn't load your account" text={text} />;
}

function AccountSkeleton() {
  return (
    <LoadingRegion label="Loading your account">
      <Skeleton width="16rem" height="2.25rem" />
      <Skeleton width="24rem" height="1rem" className={styles.line} />
    </LoadingRegion>
  );
}
