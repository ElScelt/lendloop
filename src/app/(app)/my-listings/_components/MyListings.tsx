"use client";
// The tools the signed-in neighbor lends: edit, remove, and see waiting requests.
import { useQuery } from "convex/react";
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

  return (
    <>
      <PageHeader
        title="My listings"
        description="The tools you lend. Edit them any time, or remove ones you no longer share."
        action={<NewToolButton />}
      />
      {tools === undefined && <ToolGridSkeleton label="Loading your tools" />}
      {tools?.length === 0 && (
        <EmptyState
          icon={<Wrench />}
          title="No tools yet"
          text="List your first tool. Neighbors can then ask to borrow it, and you decide."
          action={<NewToolButton />}
        />
      )}
      {tools && tools.length > 0 && (
        <ToolGrid label="Your tools">
          {tools.map((tool) => (
            <li key={tool.id}>
              <MyToolCard tool={tool} />
            </li>
          ))}
        </ToolGrid>
      )}
    </>
  );
}
