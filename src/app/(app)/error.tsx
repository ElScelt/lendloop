"use client";
// Shown when a page fails to load its data: plain words and a way to try again.
import { RefreshCw } from "lucide-react";
import { Button } from "@/client/components/ui/Button";
import { EmptyState } from "@/client/components/ui/EmptyState";
import { errorMessage } from "@/lib/errors";

export default function SignedInError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      tone="error"
      icon={<RefreshCw />}
      title="This page didn't load"
      text={errorMessage(error)}
      action={
        <Button variant="primary" onClick={reset}>
          Try again
        </Button>
      }
    />
  );
}
