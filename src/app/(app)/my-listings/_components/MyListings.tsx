"use client";
// The tools the signed-in neighbor lends: edit, remove, and see waiting requests.
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Wrench } from "lucide-react";
import { api } from "@convex/_generated/api";
import { PageHeader } from "@/client/components/layout/PageHeader";
import { NewToolButton } from "@/client/components/tools/NewToolButton";
import { ToolGridSkeleton } from "@/client/components/tools/ToolGridSkeleton";
import { ToolGrid } from "@/client/components/tools/ToolTag";
import { EmptyState } from "@/client/components/ui/EmptyState";
import { useToday } from "@/client/hooks/useToday";
import { MyToolCard } from "./MyToolCard";

export function MyListings() {
  const today = useToday();
  const tools = useQuery(api.tools.listMine, today ? { today } : "skip");
  const hasTools = tools !== undefined && tools.length > 0;

  return (
    <>
      <PageHeader
        title="My listings"
        description="The tools you lend. Edit them any time, or remove ones you no longer share."
        action={hasTools && <NewToolButton />}
      />
      <MyToolList tools={tools} />
    </>
  );
}

function MyToolList({ tools }: { tools: FunctionReturnType<typeof api.tools.listMine> | undefined }) {
  if (tools === undefined) return <ToolGridSkeleton label="Loading your tools" />;
  if (tools.length === 0) {
    return (
      <EmptyState
        icon={<Wrench />}
        title="No tools yet"
        text="List your first tool. Neighbors can then ask to borrow it, and you decide."
        action={<NewToolButton />}
      />
    );
  }
  return (
    <ToolGrid label="Your tools">
      {tools.map((tool) => (
        <li key={tool.id}>
          <MyToolCard tool={tool} />
        </li>
      ))}
    </ToolGrid>
  );
}
