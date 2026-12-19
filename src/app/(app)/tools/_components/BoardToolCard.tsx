"use client";
// A tool on the board: who lends it, if it's free today, and the Borrow button.
import type { FunctionReturnType } from "convex/server";
import Link from "next/link";
import type { api } from "@convex/_generated/api";
import { AvailabilityBadge } from "@/client/components/tools/AvailabilityBadge";
import { BorrowButton } from "@/client/components/tools/BorrowButton";
import { RemoveToolButton } from "@/client/components/tools/RemoveToolButton";
import { ToolTag } from "@/client/components/tools/ToolTag";
import { TrustedBadge } from "@/client/components/tools/TrustedBadge";
import { buttonClassName } from "@/client/components/ui/Button";
import { ROUTES } from "@/lib/constants";
import styles from "./BrowseTools.module.css";

type BoardTool = FunctionReturnType<typeof api.tools.list>[number];

export function BoardToolCard({ tool, isAdmin }: { tool: BoardTool; isAdmin: boolean }) {
  return (
    <ToolTag
      name={tool.name}
      category={tool.category}
      condition={tool.condition}
      description={tool.description}
      status={<AvailabilityBadge availability={tool.availability} />}
      footer={
        <>
          <span className={styles.owner}>
            {tool.isMine ? "Your listing" : `Lent by ${tool.ownerName}`}
            {tool.isTrustedLender && <TrustedBadge />}
          </span>
          <span className={styles.actions}>
            {isAdmin && !tool.isMine && <RemoveToolButton toolId={tool.id} toolName={tool.name} />}
            {tool.isMine ? (
              <Link href={ROUTES.myListings} className={buttonClassName("ghost", "sm")}>
                Manage
              </Link>
            ) : (
              <BorrowButton toolId={tool.id} toolName={tool.name} ownerName={tool.ownerName} />
            )}
          </span>
        </>
      }
    />
  );
}
