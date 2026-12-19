import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";

export const metadata: Metadata = { title: "Admin content studio" };
export const dynamic = "force-dynamic";

export default function AdminPage() {
  return <AdminDashboard />;
}
