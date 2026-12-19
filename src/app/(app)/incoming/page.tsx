import type { Metadata } from "next";
import { IncomingRequests } from "./_components/IncomingRequests";

export const metadata: Metadata = { title: "Incoming requests" };

export default function IncomingRequestsPage() {
  return <IncomingRequests />;
}
