import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPermission, PERMISSIONS } from "@/lib/permissions";
import { AuditAction } from "@prisma/client";

// GET /api/admin/audit - List audit logs
export async function GET(request: NextRequest) {
  const { allowed, response } = await checkPermission(PERMISSIONS.AUDIT_READ);
  if (!allowed) return response;

  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    // Filters
    const userId = searchParams.get("userId");
    const patientId = searchParams.get("patientId");
    const action = searchParams.get("action") as AuditAction | null;
    const module = searchParams.get("module");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const success = searchParams.get("success");

    // Build where clause
    const where: Record<string, unknown> = {};
    
    if (userId) where.userId = userId;
    if (patientId) where.patientId = patientId;
    if (action) where.action = action;
    if (module) where.module = module;
    if (success !== null && success !== "") {
      where.success = success === "true";
    }
    
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) (where.timestamp as Record<string, Date>).gte = new Date(startDate);
      if (endDate) (where.timestamp as Record<string, Date>).lte = new Date(endDate);
    }

    // Get total count
    const total = await prisma.auditLog.count({ where });

    // Get logs
    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: { id: true, email: true, name: true },
        },
        patient: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
      orderBy: { timestamp: "desc" },
      skip,
      take: limit,
    });

    return NextResponse.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching audit logs:", error);
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}
