import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolGridSkeleton } from "@/client/components/tools/ToolGridSkeleton";
import { BrowseTools } from "./_components/BrowseTools";

export const metadata: Metadata = { title: "Browse tools" };

export default function BrowseToolsPage() {
  // Suspense is needed because the category filter reads the URL's search params.
  return (
    <Suspense fallback={<ToolGridSkeleton label="Loading tools" />}>
      <BrowseTools />
    </Suspense>
  );
}
