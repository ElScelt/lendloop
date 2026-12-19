"use client";
// "Edit": opens the tool form filled with the listing's current values.
import { useMutation } from "convex/react";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { ToolInput } from "@convex/model/validators";
import { useMutationAction } from "@/client/hooks/useMutationAction";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { ToolForm } from "./ToolForm";

export function EditToolButton({ toolId, values }: { toolId: Id<"tools">; values: ToolInput }) {
  const [open, setOpen] = useState(false);
  const updateTool = useMutationAction(useMutation(api.tools.update), "Changes saved");

  async function saveChanges(next: ToolInput, showError: (message: string) => void) {
    const didSave = await updateTool.run({ toolId, ...next }, showError);
    if (didSave) setOpen(false);
  }

  return (
    <>
      <Button size="sm" variant="ghost" icon={<Pencil aria-hidden />} onClick={() => setOpen(true)}>
        Edit
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title={`Edit ${values.name}`}>
        <ToolForm
          initialValues={values}
          submitLabel="Save changes"
          isPending={updateTool.isPending}
          onCancel={() => setOpen(false)}
          onSubmit={saveChanges}
        />
      </Dialog>
    </>
  );
}
