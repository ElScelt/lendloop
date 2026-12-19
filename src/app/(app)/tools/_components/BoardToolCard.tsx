"use client";
// A tool on the board: whether it is free, who lends it, and the Borrow button.
// Everyone, admins included, sees the same card; moderation lives on the Admin page.
import type { FunctionReturnType } from "convex/server";
import Link from "next/link";
import type { api } from "@convex/_generated/api";
import { AvailabilityLine } from "@/client/components/tools/AvailabilityLine";
import { BorrowButton } from "@/client/components/tools/BorrowButton";
import { ToolTag } from "@/client/components/tools/ToolTag";
import { TrustedBadge } from "@/client/components/tools/TrustedBadge";
import { buttonClassName } from "@/client/components/ui/Button";
import { ROUTES } from "@/lib/constants";

type BoardTool = FunctionReturnType<typeof api.tools.list>[number];

export function BoardToolCard({ tool }: { tool: BoardTool }) {
  return (
    <ToolTag
      name={tool.name}
      category={tool.category}
      condition={tool.condition}
      description={tool.description}
      status={<AvailabilityLine availability={tool.availability} />}
      meta={
        <>
          <span>{tool.isMine ? "Your listing" : `Lent by ${tool.ownerName}`}</span>
          {tool.isTrustedLender && <TrustedBadge />}
        </>
      }
      actions={
        tool.isMine ? (
          <ManageLink />
        ) : (
          <BorrowButton
            toolId={tool.id}
            toolName={tool.name}
            ownerName={tool.ownerName}
            freeFrom={tool.availability.freeFrom}
          />
        )
      }
    />
  );
}

function ManageLink() {
  return (
    <Link href={ROUTES.myListings} className={buttonClassName("secondary", "sm")}>
      Manage in My listings
    </Link>
  );
}
