"use client";
// Renders the signed-in pages only after Convex knows the user, so no query runs too early.
import { RefreshCw } from "lucide-react";
import { useStoreUserOnSignIn } from "@/client/hooks/useStoreUserOnSignIn";
import { GENERIC_ERROR_MESSAGE } from "@/lib/constants";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { LoadingRegion, Skeleton } from "../ui/Skeleton";
import styles from "./SignedInGate.module.css";

const NOT_CONNECTED_MESSAGE =
  "You’re signed in, but we couldn’t connect to the board. Check your connection and try again.";

export function SignedInGate({ children }: { children: React.ReactNode }) {
  const status = useStoreUserOnSignIn();
  if (status === "ready") return children;
  if (status === "loading") return <AccountSkeleton />;
  const text = status === "notConnected" ? NOT_CONNECTED_MESSAGE : GENERIC_ERROR_MESSAGE;
  return (
    <EmptyState
      heading="h1"
      tone="error"
      icon={<RefreshCw />}
      title="We couldn't load your account"
      text={text}
      action={<Button onClick={() => window.location.reload()}>Reload page</Button>}
    />
  );
}

function AccountSkeleton() {
  return (
    <LoadingRegion label="Loading your account">
      <Skeleton width="16rem" height="2.25rem" />
      <Skeleton width="24rem" height="1rem" className={styles.line} />
    </LoadingRegion>
  );
}
