"use client";
// Renders the signed-in pages only after Convex knows the user, so no query runs too early.
import { useStoreUserOnSignIn } from "@/client/hooks/useStoreUserOnSignIn";
import { GENERIC_ERROR_MESSAGE } from "@/lib/constants";
import { LoadingRegion, Skeleton } from "../ui/Skeleton";
import styles from "./SignedInGate.module.css";

export function SignedInGate({ children }: { children: React.ReactNode }) {
  const { isReady, hasFailed } = useStoreUserOnSignIn();
  if (hasFailed)
    return (
      <p role="alert" className={styles.error}>
        {GENERIC_ERROR_MESSAGE}
      </p>
    );
  if (!isReady) {
    return (
      <LoadingRegion label="Loading your account">
        <Skeleton width="16rem" height="2.25rem" />
        <Skeleton width="24rem" height="1rem" className={styles.line} />
      </LoadingRegion>
    );
  }
  return children;
}
