import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPermission, PERMISSIONS } from "@/lib/permissions";
import { audit } from "@/lib/audit";
import { AuditAction } from "@prisma/client";

// GET /api/admin/audit/export - Export audit logs as CSV
export async function GET(request: NextRequest) {
  const { allowed, response } = await checkPermission(PERMISSIONS.AUDIT_EXPORT);
  if (!allowed) return response;

  try {
    const { searchParams } = new URL(request.url);
    
    // Filters
    const userId = searchParams.get("userId");
    const patientId = searchParams.get("patientId");
    const action = searchParams.get("action") as AuditAction | null;
    const module = searchParams.get("module");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Build where clause
    const where: Record<string, unknown> = {};
    
    if (userId) where.userId = userId;
    if (patientId) where.patientId = patientId;
    if (action) where.action = action;
    if (module) where.module = module;
    
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) (where.timestamp as Record<string, Date>).gte = new Date(startDate);
      if (endDate) (where.timestamp as Record<string, Date>).lte = new Date(endDate);
    }

    // Get all logs matching criteria (limit to 10000 for safety)
    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: { email: true, name: true },
        },
        patient: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { timestamp: "desc" },
      take: 10000,
    });

    // Generate CSV
    const headers = [
      "Timestamp",
      "Action",
      "Module",
      "User Email",
      "User Name",
      "Patient Name",
      "Resource ID",
      "Resource Type",
      "Description",
      "Success",
      "IP Address",
      "User Agent",
    ];

    const rows = logs.map((log) => [
      log.timestamp.toISOString(),
      log.action,
      log.module,
      log.user?.email || "",
      log.user?.name || "",
      log.patient ? `${log.patient.firstName} ${log.patient.lastName}` : "",
      log.resourceId || "",
      log.resourceType || "",
      (log.description || "").replace(/"/g, '""'),
      log.success ? "Yes" : "No",
      log.ipAddress || "",
      (log.userAgent || "").replace(/"/g, '""'),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    // Log the export
    await audit.dataExported("audit", `Exported ${logs.length} audit log entries`, {
      filters: { userId, patientId, action, module, startDate, endDate },
      count: logs.length,
    });

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="audit-logs-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting audit logs:", error);
    return NextResponse.json({ error: "Failed to export audit logs" }, { status: 500 });
  }
}
