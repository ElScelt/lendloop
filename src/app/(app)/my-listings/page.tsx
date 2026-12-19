import type { Metadata } from "next";
import { MyListings } from "./_components/MyListings";

export const metadata: Metadata = { title: "My listings" };

export default function MyListingsPage() {
  return <MyListings />;
}
