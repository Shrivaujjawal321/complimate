import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

interface Notification {
  id: string;
  type: "warning" | "info" | "error" | "success";
  category: string;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  createdAt: string;
}

export async function GET() {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const orgId = user.orgId;
  const now = new Date();
  const thirtyDaysFromNow = new Date(
    now.getTime() + 30 * 24 * 60 * 60 * 1000
  );

  const [controls, evidence, policies, risks] = await Promise.all([
    prisma.control.findMany({ where: { orgId } }),
    prisma.evidence.findMany({ where: { orgId } }),
    prisma.policy.findMany({ where: { orgId } }),
    prisma.risk.findMany({ where: { orgId } }),
  ]);

  const notifications: Notification[] = [];
  let idCounter = 1;

  // Evidence expiring soon (within 30 days)
  evidence.forEach((e) => {
    if (e.expiresAt && new Date(e.expiresAt) <= thirtyDaysFromNow) {
      const daysUntilExpiry = Math.ceil(
        (new Date(e.expiresAt).getTime() - now.getTime()) /
          (1000 * 60 * 60 * 24)
      );
      const isExpired = daysUntilExpiry <= 0;

      notifications.push({
        id: `notif-${idCounter++}`,
        type: isExpired ? "error" : "warning",
        category: "evidence",
        title: isExpired
          ? "Evidence Expired"
          : "Evidence Expiring Soon",
        message: isExpired
          ? `"${e.title}" has expired. Please upload updated evidence.`
          : `"${e.title}" expires in ${daysUntilExpiry} day(s). Please renew or replace this evidence.`,
        entityType: "evidence",
        entityId: e.id,
        createdAt: now.toISOString(),
      });
    }
  });

  // Control review due (non-compliant or not started controls)
  const nonCompliantControls = controls.filter(
    (c) => c.status === "non_compliant"
  );
  if (nonCompliantControls.length > 0) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "error",
      category: "controls",
      title: "Non-Compliant Controls",
      message: `${nonCompliantControls.length} control(s) are marked as non-compliant and require immediate attention.`,
      createdAt: now.toISOString(),
    });
  }

  const notStartedControls = controls.filter(
    (c) => c.status === "not_started"
  );
  if (notStartedControls.length > 0) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "warning",
      category: "controls",
      title: "Controls Not Started",
      message: `${notStartedControls.length} control(s) have not been started. Begin implementation to improve compliance.`,
      createdAt: now.toISOString(),
    });
  }

  // Controls without evidence
  const controlsWithoutEvidence = controls.filter(
    (c) =>
      c.status !== "not_started" &&
      !evidence.some((e) => e.controlId === c.id)
  );
  if (controlsWithoutEvidence.length > 0) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "info",
      category: "evidence",
      title: "Controls Missing Evidence",
      message: `${controlsWithoutEvidence.length} active control(s) have no supporting evidence uploaded.`,
      createdAt: now.toISOString(),
    });
  }

  // Policy needs approval
  const draftPolicies = policies.filter((p) => p.status === "draft");
  if (draftPolicies.length > 0) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "info",
      category: "policies",
      title: "Policies Awaiting Approval",
      message: `${draftPolicies.length} policy/policies in draft status need review and approval.`,
      createdAt: now.toISOString(),
    });
  }

  const reviewPolicies = policies.filter((p) => p.status === "review");
  if (reviewPolicies.length > 0) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "warning",
      category: "policies",
      title: "Policies Under Review",
      message: `${reviewPolicies.length} policy/policies are under review and pending final approval.`,
      createdAt: now.toISOString(),
    });
  }

  // High/critical risks
  const criticalRisks = risks.filter(
    (r) =>
      (r.likelihood === "critical" || r.impact === "critical") &&
      r.status !== "mitigated" &&
      r.status !== "accepted"
  );
  if (criticalRisks.length > 0) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "error",
      category: "risks",
      title: "Critical Risks Require Attention",
      message: `${criticalRisks.length} risk(s) with critical likelihood or impact have not been mitigated.`,
      createdAt: now.toISOString(),
    });
  }

  const highRisks = risks.filter(
    (r) =>
      (r.likelihood === "high" || r.impact === "high") &&
      r.status !== "mitigated" &&
      r.status !== "accepted" &&
      r.likelihood !== "critical" &&
      r.impact !== "critical"
  );
  if (highRisks.length > 0) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "warning",
      category: "risks",
      title: "High Risks Outstanding",
      message: `${highRisks.length} high-severity risk(s) are still being addressed.`,
      createdAt: now.toISOString(),
    });
  }

  // Low compliance warning
  const overallCompliance =
    controls.length > 0
      ? Math.round(
          (controls.filter((c) => c.status === "compliant").length /
            controls.length) *
            100
        )
      : 0;

  if (controls.length > 0 && overallCompliance < 50) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "error",
      category: "compliance",
      title: "Low Compliance Score",
      message: `Overall compliance is at ${overallCompliance}%. Significant effort needed to achieve audit readiness.`,
      createdAt: now.toISOString(),
    });
  } else if (controls.length > 0 && overallCompliance < 80) {
    notifications.push({
      id: `notif-${idCounter++}`,
      type: "warning",
      category: "compliance",
      title: "Compliance Below Target",
      message: `Overall compliance is at ${overallCompliance}%. Target is 80% for audit readiness.`,
      createdAt: now.toISOString(),
    });
  }

  // Sort by type priority: error > warning > info > success
  const typePriority: Record<string, number> = {
    error: 0,
    warning: 1,
    info: 2,
    success: 3,
  };
  notifications.sort(
    (a, b) => (typePriority[a.type] || 3) - (typePriority[b.type] || 3)
  );

  return NextResponse.json({
    notifications,
    summary: {
      total: notifications.length,
      errors: notifications.filter((n) => n.type === "error").length,
      warnings: notifications.filter((n) => n.type === "warning").length,
      info: notifications.filter((n) => n.type === "info").length,
    },
  });
  } catch (error) {
    return handleApiError(error);
  }
}
