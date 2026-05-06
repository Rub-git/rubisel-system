import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { AdminClient } from "./_components/admin-client";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  // Check if user has admin access
  const canViewUsers = hasPermission(session.user.role, PERMISSIONS.USERS_READ);
  const canViewAudit = hasPermission(session.user.role, PERMISSIONS.AUDIT_READ);

  if (!canViewUsers && !canViewAudit) {
    redirect("/dashboard");
  }

  return <AdminClient canViewUsers={canViewUsers} canViewAudit={canViewAudit} />;
}
