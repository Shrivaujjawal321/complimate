import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const orgId = user.orgId;

  const [
    controls,
    totalEvidence,
    totalPolicies,
    totalRisks,
    recentActivity,
    org,
  ] = await Promise.all([
    prisma.control.findMany({ where: { orgId } }),
    prisma.evidence.count({ where: { orgId } }),
    prisma.policy.count({ where: { orgId } }),
    prisma.risk.count({ where: { orgId } }),
    prisma.auditLog.findMany({
      where: { orgId },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.organization.findUnique({ where: { id: orgId } }),
  ]);

  const selectedFrameworks: string[] = JSON.parse(
    org?.selectedFrameworks || "[]"
  );

  const totalControls = controls.length;
  const compliantControls = controls.filter(
    (c) => c.status === "compliant"
  ).length;
  const inProgressControls = controls.filter(
    (c) => c.status === "in_progress"
  ).length;
  const notStartedControls = controls.filter(
    (c) => c.status === "not_started"
  ).length;
  const nonCompliantControls = controls.filter(
    (c) => c.status === "non_compliant"
  ).length;

  const overallCompliance =
    totalControls > 0
      ? Math.round((compliantControls / totalControls) * 100)
      : 0;

  // Per-framework compliance
  const frameworkStats = selectedFrameworks.map((fw) => {
    const fwControls = controls.filter((c) => c.framework === fw);
    const fwCompliant = fwControls.filter(
      (c) => c.status === "compliant"
    ).length;
    return {
      framework: fw,
      total: fwControls.length,
      compliant: fwCompliant,
      percentage:
        fwControls.length > 0
          ? Math.round((fwCompliant / fwControls.length) * 100)
          : 0,
    };
  });

  // Controls needing attention (not_started or non_compliant)
  const upcomingActions = controls
    .filter((c) => c.status === "not_started" || c.status === "non_compliant")
    .slice(0, 5)
    .map((c) => ({
      id: c.id,
      controlId: c.controlId,
      title: c.title,
      framework: c.framework,
      status: c.status,
    }));

    return NextResponse.json({
      overallCompliance,
      totalControls,
      controlsByStatus: {
        compliant: compliantControls,
        in_progress: inProgressControls,
        not_started: notStartedControls,
        non_compliant: nonCompliantControls,
      },
      totalEvidence,
      totalPolicies,
      totalRisks,
      selectedFrameworks,
      frameworkStats,
      recentActivity,
      upcomingActions,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
