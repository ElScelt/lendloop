"use client";
// Runs a Convex mutation for a button or form: tracks "pending", blocks a second run while the first
// is in flight (no double submit), and always shows a success or error toast.
import type { ReactMutation } from "convex/react";
import type { FunctionArgs, FunctionReference } from "convex/server";
import { useRef, useState } from "react";
import { errorMessage } from "@/lib/errors";
import { useNotify } from "./useNotify";

export function useMutationAction<Mutation extends FunctionReference<"mutation">>(
  mutate: ReactMutation<Mutation>,
  successMessage: string,
) {
  const [isPending, setIsPending] = useState(false);
  const isRunning = useRef(false);
  const notify = useNotify();

  /** Returns true when the mutation worked. */
  async function run(args: FunctionArgs<Mutation>): Promise<boolean> {
    if (isRunning.current) return false;
    isRunning.current = true;
    setIsPending(true);
    try {
      await mutate(args);
      notify.success(successMessage);
      return true;
    } catch (error) {
      notify.error(errorMessage(error));
      return false;
    } finally {
      isRunning.current = false;
      setIsPending(false);
    }
  }

  return { run, isPending };
}
