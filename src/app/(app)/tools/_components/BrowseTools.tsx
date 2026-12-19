"use client";
// The neighborhood board: every tool with today's availability, filtered by category.
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { PackageSearch } from "lucide-react";
import { api } from "@convex/_generated/api";
import type { ToolCategory } from "@convex/model/validators";
import { PageHeader } from "@/client/components/layout/PageHeader";
import { NewToolButton } from "@/client/components/tools/NewToolButton";
import { ToolGridSkeleton } from "@/client/components/tools/ToolGridSkeleton";
import { ToolGrid } from "@/client/components/tools/ToolTag";
import { EmptyState } from "@/client/components/ui/EmptyState";
import { useToday } from "@/client/hooks/useToday";
import { BoardToolCard } from "./BoardToolCard";
import { CategoryFilter, useCategoryFromUrl } from "./CategoryFilter";
import styles from "./BrowseTools.module.css";

type BoardTools = FunctionReturnType<typeof api.tools.list>;

export function BrowseTools() {
  const today = useToday();
  const category = useCategoryFromUrl();
  const tools = useQuery(api.tools.list, today ? { today, category: category ?? undefined } : "skip");
  const me = useQuery(api.users.current);
  const hasTools = tools !== undefined && tools.length > 0;

  return (
    <>
      <PageHeader
        title="Browse tools"
        description="Everything your neighbors lend. Pick a tool and ask for the days you need it."
        action={hasTools && <NewToolButton />}
      />
      <div className={styles.toolbar}>
        <CategoryFilter category={category} />
        {hasTools && (
          <p className={styles.count} aria-live="polite">
            {tools.length} {tools.length === 1 ? "tool" : "tools"}
          </p>
        )}
      </div>
      <ToolBoard tools={tools} category={category} isAdmin={me?.role === "admin"} />
    </>
  );
}

type ToolBoardProps = { tools: BoardTools | undefined; category: ToolCategory | null; isAdmin: boolean };

function ToolBoard({ tools, category, isAdmin }: ToolBoardProps) {
  if (tools === undefined) return <ToolGridSkeleton label="Loading tools" />;
  if (tools.length === 0) {
    const text = category
      ? "Nobody lends in this category yet. Try another one, or list yours."
      : "Be the first to lend something to your neighbors.";
    return (
      <EmptyState icon={<PackageSearch />} title="No tools here yet" text={text} action={<NewToolButton />} />
    );
  }
  return (
    <ToolGrid label="Tools">
      {tools.map((tool) => (
        <li key={tool.id}>
          <BoardToolCard tool={tool} isAdmin={isAdmin} />
        </li>
      ))}
    </ToolGrid>
  );
}
