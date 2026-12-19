"use client";
// After Clerk signs someone in, make sure Convex has their users row before any page asks for data.
import { useConvexAuth, useMutation } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@convex/_generated/api";

export type AccountStatus = "loading" | "ready" | "failed" | "notConnected";

export function useStoreUserOnSignIn(): AccountStatus {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const storeUser = useMutation(api.users.store);
  const [storeResult, setStoreResult] = useState<"ready" | "failed" | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    storeUser({})
      .then(() => setStoreResult("ready"))
      .catch(() => setStoreResult("failed"));
  }, [isAuthenticated, storeUser]);

  if (isLoading) return "loading";
  // Signed in with Clerk, but Convex did not accept the token: usually a setup problem.
  if (!isAuthenticated) return "notConnected";
  return storeResult ?? "loading";
}
