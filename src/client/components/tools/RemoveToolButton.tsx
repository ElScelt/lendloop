"use client";
// "Remove": asks first, then removes the listing. Owners and admins use the same button.
import { useMutation } from "convex/react";
import { Trash2 } from "lucide-react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutationAction } from "@/client/hooks/useMutationAction";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../ui/ConfirmDialog";

export function RemoveToolButton({ toolId, toolName }: { toolId: Id<"tools">; toolName: string }) {
  const removeTool = useMutationAction(useMutation(api.tools.remove), `${toolName} was removed`);

  return (
    <ConfirmDialog
      trigger={
        <Button size="sm" variant="ghost" icon={<Trash2 aria-hidden />}>
          Remove
        </Button>
      }
      title={`Remove ${toolName}?`}
      description="The listing disappears for everyone, and requests still waiting for an answer are declined. Loans already approved stay visible until the tool is returned."
      confirmLabel="Remove listing"
      cancelLabel="Keep listing"
      pendingLabel="Removing…"
      onConfirm={() => removeTool.run({ toolId })}
    />
  );
}
