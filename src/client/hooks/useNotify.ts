"use client";
// Short helpers for success and error toasts.
import { Toast } from "@base-ui/react/toast";
import { useMemo } from "react";

export function useNotify() {
  const toastManager = Toast.useToastManager();
  return useMemo(
    () => ({
      success: (title: string) => toastManager.add({ title, type: "success" }),
      error: (title: string) => toastManager.add({ title, type: "error", priority: "high" }),
    }),
    [toastManager],
  );
}
