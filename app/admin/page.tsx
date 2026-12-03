import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/jwt";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return <AdminDashboardShell initialUser={admin} />;
}
