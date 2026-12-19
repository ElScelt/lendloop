"use client";
// One of my tools: availability, waiting requests (links to Incoming), Edit and Remove.
import type { FunctionReturnType } from "convex/server";
import Link from "next/link";
import type { api } from "@convex/_generated/api";
import { AvailabilityBadge } from "@/client/components/tools/AvailabilityBadge";
import { EditToolButton } from "@/client/components/tools/EditToolButton";
import { RemoveToolButton } from "@/client/components/tools/RemoveToolButton";
import { ToolTag } from "@/client/components/tools/ToolTag";
import { ROUTES } from "@/lib/constants";
import styles from "./MyToolCard.module.css";

type MyTool = FunctionReturnType<typeof api.tools.listMine>[number];

export function MyToolCard({ tool }: { tool: MyTool }) {
  const { id, name, category, condition, description } = tool;
  return (
    <ToolTag
      name={name}
      category={category}
      condition={condition}
      description={description}
      status={<AvailabilityBadge availability={tool.availability} />}
      footer={
        <>
          <RequestsLink count={tool.openRequestCount} />
          <span className={styles.actions}>
            <EditToolButton toolId={id} values={{ name, category, condition, description }} />
            <RemoveToolButton toolId={id} toolName={name} />
          </span>
        </>
      }
    />
  );
}

function RequestsLink({ count }: { count: number }) {
  if (count === 0) return <span className={styles.quiet}>No requests waiting</span>;
  return (
    <Link href={ROUTES.incoming} className={styles.requests}>
      {count} {count === 1 ? "request" : "requests"} waiting
    </Link>
  );
}
