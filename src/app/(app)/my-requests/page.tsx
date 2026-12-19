import type { Metadata } from "next";
import { MyRequests } from "./_components/MyRequests";

export const metadata: Metadata = { title: "My requests" };

export default function MyRequestsPage() {
  return <MyRequests />;
}
