import type { Metadata } from "next";
import { AdminDashboard } from "./_components/AdminDashboard";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return <AdminDashboard />;
}
