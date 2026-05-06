import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPermission, PERMISSIONS } from "@/lib/permissions";

// GET /api/admin/audit/stats - Get audit statistics
export async function GET() {
  const { allowed, response } = await checkPermission(PERMISSIONS.AUDIT_READ);
  if (!allowed) return response;

  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get counts
    const [totalLogs, todayLogs, weekLogs, failedLogins, modules, recentActivity] =
      await Promise.all([
        prisma.auditLog.count(),
        prisma.auditLog.count({ where: { timestamp: { gte: today } } }),
        prisma.auditLog.count({ where: { timestamp: { gte: weekAgo } } }),
        prisma.auditLog.count({
          where: { action: "LOGIN_FAILED", timestamp: { gte: weekAgo } },
        }),
        prisma.auditLog.groupBy({
          by: ["module"],
          _count: { module: true },
          orderBy: { _count: { module: "desc" } },
          take: 10,
        }),
        prisma.auditLog.findMany({
          take: 10,
          orderBy: { timestamp: "desc" },
          include: {
            user: { select: { email: true, name: true } },
          },
        }),
      ]);

    return NextResponse.json({
      totalLogs,
      todayLogs,
      weekLogs,
      failedLogins,
      moduleBreakdown: modules.map((m) => ({
        module: m.module,
        count: m._count.module,
      })),
      recentActivity,
    });
  } catch (error) {
    console.error("Error fetching audit stats:", error);
    return NextResponse.json({ error: "Failed to fetch audit stats" }, { status: 500 });
  }
}
