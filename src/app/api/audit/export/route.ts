import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const { searchParams } = new URL(request.url);
  const entity = searchParams.get("entity");
  const action = searchParams.get("action");
  const dateFrom = searchParams.get("dateFrom");
  const dateTo = searchParams.get("dateTo");

  const where: Record<string, unknown> = { orgId: user.orgId };
  if (entity) where.entity = entity;
  if (action) where.action = action;
  if (dateFrom || dateTo) {
    const dateFilter: Record<string, Date> = {};
    if (dateFrom) dateFilter.gte = new Date(dateFrom);
    if (dateTo) {
      const endDate = new Date(dateTo);
      endDate.setHours(23, 59, 59, 999);
      dateFilter.lte = endDate;
    }
    where.createdAt = dateFilter;
  }

  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  // Generate CSV
  const headers = ["ID", "Timestamp", "Action", "Entity", "Entity ID", "User ID", "Details"];
  const rows = logs.map((log) => [
    log.id,
    new Date(log.createdAt).toISOString(),
    log.action,
    log.entity,
    log.entityId || "",
    log.userId || "",
    `"${(log.details || "").replace(/"/g, '""')}"`,
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

  await prisma.auditLog.create({
    data: {
      orgId: user.orgId,
      userId: user.id,
      action: "exported",
      entity: "audit-log",
      details: `Exported ${logs.length} audit log entries as CSV`,
    },
  });

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="audit-log-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
  } catch (error) {
    return handleApiError(error);
  }
}
