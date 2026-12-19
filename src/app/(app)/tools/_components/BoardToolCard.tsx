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

type BoardTool = FunctionReturnType<typeof api.tools.list>[number];

export function BoardToolCard({ tool, isAdmin }: { tool: BoardTool; isAdmin: boolean }) {
  return (
    <ToolTag
      name={tool.name}
      category={tool.category}
      condition={tool.condition}
      description={tool.description}
      status={<AvailabilityBadge availability={tool.availability} />}
      meta={
        <>
          {tool.isMine ? "Your listing" : `Lent by ${tool.ownerName}`}
          {tool.isTrustedLender && <TrustedBadge />}
        </>
      }
      actions={tool.isMine ? <ManageLink /> : <NeighborActions tool={tool} isAdmin={isAdmin} />}
    />
  );
}

function NeighborActions({ tool, isAdmin }: { tool: BoardTool; isAdmin: boolean }) {
  return (
    <>
      {isAdmin && <RemoveToolButton toolId={tool.id} toolName={tool.name} />}
      <BorrowButton toolId={tool.id} toolName={tool.name} ownerName={tool.ownerName} />
    </>
  );
}

function ManageLink() {
  return (
    <Link href={ROUTES.myListings} className={buttonClassName("secondary", "sm")}>
      Manage in My listings
    </Link>
  );
}
