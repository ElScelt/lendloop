"use client";
// Tools free today, for visitors who are not signed in: name and category only, no owner details.
import { useQuery } from "convex/react";
import { PackageOpen } from "lucide-react";
import { api } from "@convex/_generated/api";
import { ToolGridSkeleton } from "@/client/components/tools/ToolGridSkeleton";
import { ToolGrid, ToolTag } from "@/client/components/tools/ToolTag";
import { EmptyState } from "@/client/components/ui/EmptyState";
import { useToday } from "@/client/hooks/useToday";

export function PublicToolList() {
  const today = useToday();
  const tools = useQuery(api.tools.listPublic, today ? { today } : "skip");

  if (tools === undefined) return <ToolGridSkeleton label="Loading tools" />;
  if (tools.length === 0) {
    return (
      <EmptyState
        icon={<PackageOpen />}
        title="Nothing free right now"
        text="Sign in and be the first neighbor to list a tool."
      />
    );
  }
  return (
    <ToolGrid label="Tools free today">
      {tools.map((tool, index) => (
        <li key={`${tool.category}-${tool.name}-${index}`}>
          <ToolTag heading="h3" name={tool.name} category={tool.category} />
        </li>
      ))}
    </ToolGrid>
  );
}
