"use client";
// "List a tool": the button and the dialog it opens.
import { useMutation } from "convex/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import type { ToolInput } from "@convex/model/validators";
import { useMutationAction } from "@/client/hooks/useMutationAction";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { EMPTY_TOOL, ToolForm } from "./ToolForm";

export function NewToolButton() {
  const [open, setOpen] = useState(false);
  const createTool = useMutationAction(useMutation(api.tools.create), "Your tool is listed");

  async function saveTool(values: ToolInput, showError: (message: string) => void) {
    const didSave = await createTool.run(values, showError);
    if (didSave) setOpen(false);
  }

  return (
    <>
      <Button variant="primary" icon={<Plus aria-hidden />} onClick={() => setOpen(true)}>
        List a tool
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="List a tool"
        description="Neighbors will see the name, category, condition and description."
      >
        <ToolForm
          initialValues={EMPTY_TOOL}
          submitLabel="List tool"
          isPending={createTool.isPending}
          onCancel={() => setOpen(false)}
          onSubmit={saveTool}
        />
      </Dialog>
    </>
  );
}
