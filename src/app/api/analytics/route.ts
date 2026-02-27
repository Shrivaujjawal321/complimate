import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const orgId = user.orgId;

  const [controls, evidence, policies, risks, auditLogs, org] =
    await Promise.all([
      prisma.control.findMany({ where: { orgId } }),
      prisma.evidence.findMany({ where: { orgId } }),
      prisma.policy.findMany({ where: { orgId } }),
      prisma.risk.findMany({ where: { orgId } }),
      prisma.auditLog.findMany({
        where: { orgId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.organization.findUnique({ where: { id: orgId } }),
    ]);

  const selectedFrameworks: string[] = JSON.parse(
    org?.selectedFrameworks || "[]"
  );

  // --- Controls by status ---
  const controlsByStatus = {
    compliant: controls.filter((c) => c.status === "compliant").length,
    in_progress: controls.filter((c) => c.status === "in_progress").length,
    not_started: controls.filter((c) => c.status === "not_started").length,
    non_compliant: controls.filter((c) => c.status === "non_compliant").length,
  };

  // --- Compliance score trend (simulated over last 6 months) ---
  const now = new Date();
  const complianceScoreTrend = [];
  const totalControls = controls.length;
  const currentCompliant = controlsByStatus.compliant;

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthLabel = date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });

    // Simulate a growth trend toward current state
    const factor = totalControls > 0 ? (6 - i) / 6 : 0;
    const simulatedCompliant = Math.round(currentCompliant * factor);
    const score =
      totalControls > 0
        ? Math.round((simulatedCompliant / totalControls) * 100)
        : 0;

    complianceScoreTrend.push({ month: monthLabel, score });
  }

  // --- Evidence collection progress ---
  const controlsWithEvidence = controls.filter((c) =>
    evidence.some((e) => e.controlId === c.id)
  ).length;
  const evidenceByType: Record<string, number> = {};
  evidence.forEach((e) => {
    evidenceByType[e.type] = (evidenceByType[e.type] || 0) + 1;
  });
  const evidenceByStatus = {
    current: evidence.filter((e) => e.status === "current").length,
    expired: evidence.filter((e) => e.status === "expired").length,
    pending: evidence.filter(
      (e) => e.status !== "current" && e.status !== "expired"
    ).length,
  };

  // --- Risk heat map data ---
  const riskLevels = ["low", "medium", "high", "critical"];
  const riskHeatMap = riskLevels.map((likelihood) =>
    riskLevels.map(
      (impact) =>
        risks.filter(
          (r) => r.likelihood === likelihood && r.impact === impact
        ).length
    )
  );
  const risksByStatus: Record<string, number> = {};
  risks.forEach((r) => {
    risksByStatus[r.status] = (risksByStatus[r.status] || 0) + 1;
  });

  // --- Framework comparison ---
  const frameworkComparison = selectedFrameworks.map((fw) => {
    const fwControls = controls.filter((c) => c.framework === fw);
    const fwCompliant = fwControls.filter(
      (c) => c.status === "compliant"
    ).length;
    const fwInProgress = fwControls.filter(
      (c) => c.status === "in_progress"
    ).length;
    const fwNotStarted = fwControls.filter(
      (c) => c.status === "not_started"
    ).length;
    const fwNonCompliant = fwControls.filter(
      (c) => c.status === "non_compliant"
    ).length;
    const fwWithEvidence = fwControls.filter((c) =>
      evidence.some((e) => e.controlId === c.id)
    ).length;

    return {
      framework: fw,
      total: fwControls.length,
      compliant: fwCompliant,
      inProgress: fwInProgress,
      notStarted: fwNotStarted,
      nonCompliant: fwNonCompliant,
      withEvidence: fwWithEvidence,
      compliancePercentage:
        fwControls.length > 0
          ? Math.round((fwCompliant / fwControls.length) * 100)
          : 0,
    };
  });

  // --- Policy status breakdown ---
  const policyByStatus = {
    draft: policies.filter((p) => p.status === "draft").length,
    review: policies.filter((p) => p.status === "review").length,
    approved: policies.filter((p) => p.status === "approved").length,
    archived: policies.filter((p) => p.status === "archived").length,
  };
  const aiGeneratedPolicies = policies.filter((p) => p.aiGenerated).length;

  // --- Audit readiness trend (simulated over last 6 months) ---
  const auditReadinessTrend = [];
  const checkedItems = [
    selectedFrameworks.length > 0,
    totalControls > 0 && controlsByStatus.compliant === totalControls,
    totalControls > 0 && controlsWithEvidence === totalControls,
    policies.length >= 3,
    policies.length > 0 &&
      policies.every((p) => p.status === "approved"),
    risks.length > 0,
    risks.length > 0 &&
      risks.every(
        (r) => r.status === "mitigated" || r.status === "accepted"
      ),
  ];
  const currentReadiness = Math.round(
    (checkedItems.filter(Boolean).length / checkedItems.length) * 100
  );

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthLabel = date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    const factor = (6 - i) / 6;
    const score = Math.round(currentReadiness * factor);
    auditReadinessTrend.push({ month: monthLabel, score });
  }

  // --- Activity summary by day (last 30 days) ---
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const recentLogs = auditLogs.filter(
    (l) => new Date(l.createdAt) >= thirtyDaysAgo
  );
  const activityByDay: Record<string, number> = {};
  recentLogs.forEach((l) => {
    const day = new Date(l.createdAt).toISOString().split("T")[0];
    activityByDay[day] = (activityByDay[day] || 0) + 1;
  });

  return NextResponse.json({
    complianceScoreTrend,
    controlsByStatus,
    totalControls,
    evidenceProgress: {
      total: totalControls,
      withEvidence: controlsWithEvidence,
      percentage:
        totalControls > 0
          ? Math.round((controlsWithEvidence / totalControls) * 100)
          : 0,
      byType: evidenceByType,
      byStatus: evidenceByStatus,
      totalEvidenceItems: evidence.length,
    },
    riskHeatMap,
    riskLevels,
    risksByStatus,
    totalRisks: risks.length,
    frameworkComparison,
    policyByStatus,
    totalPolicies: policies.length,
    aiGeneratedPolicies,
    auditReadinessTrend,
    currentReadiness,
    activityByDay,
    selectedFrameworks,
  });
  } catch (error) {
    return handleApiError(error);
  }
}
