"use client";
// After Clerk signs someone in, make sure Convex has their users row before any page asks for data.
import { useConvexAuth, useMutation } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@convex/_generated/api";

export function useStoreUserOnSignIn(): { isReady: boolean; hasFailed: boolean } {
  const { isAuthenticated } = useConvexAuth();
  const storeUser = useMutation(api.users.store);
  const [state, setState] = useState({ isReady: false, hasFailed: false });

  useEffect(() => {
    if (!isAuthenticated) return;
    storeUser({})
      .then(() => setState({ isReady: true, hasFailed: false }))
      .catch(() => setState({ isReady: false, hasFailed: true }));
  }, [isAuthenticated, storeUser]);

  return state;
}
