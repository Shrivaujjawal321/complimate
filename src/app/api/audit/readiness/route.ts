import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const orgId = user.orgId;

  const [controls, evidence, policies, risks, org] = await Promise.all([
    prisma.control.findMany({ where: { orgId } }),
    prisma.evidence.findMany({ where: { orgId } }),
    prisma.policy.findMany({ where: { orgId } }),
    prisma.risk.findMany({ where: { orgId } }),
    prisma.organization.findUnique({ where: { id: orgId } }),
  ]);

  const selectedFrameworks: string[] = JSON.parse(
    org?.selectedFrameworks || "[]"
  );

  // Checklist items
  const checklist = [];

  // Framework selection
  checklist.push({
    id: "frameworks-selected",
    label: "Select compliance frameworks",
    category: "Setup",
    completed: selectedFrameworks.length > 0,
  });

  // Controls assessment
  const totalControls = controls.length;
  const assessedControls = controls.filter(
    (c) => c.status !== "not_started"
  ).length;
  const compliantControls = controls.filter(
    (c) => c.status === "compliant"
  ).length;

  checklist.push({
    id: "controls-assessed",
    label: "Assess all controls (at least review status)",
    category: "Controls",
    completed: totalControls > 0 && assessedControls === totalControls,
    progress:
      totalControls > 0
        ? Math.round((assessedControls / totalControls) * 100)
        : 0,
  });

  checklist.push({
    id: "controls-compliant",
    label: "Achieve 80%+ controls compliance",
    category: "Controls",
    completed:
      totalControls > 0 && compliantControls / totalControls >= 0.8,
    progress:
      totalControls > 0
        ? Math.round((compliantControls / totalControls) * 100)
        : 0,
  });

  // Evidence collection
  const controlsWithEvidence = controls.filter((c) =>
    evidence.some((e) => e.controlId === c.id)
  ).length;

  checklist.push({
    id: "evidence-collected",
    label: "Upload evidence for all controls",
    category: "Evidence",
    completed: totalControls > 0 && controlsWithEvidence === totalControls,
    progress:
      totalControls > 0
        ? Math.round((controlsWithEvidence / totalControls) * 100)
        : 0,
  });

  checklist.push({
    id: "evidence-current",
    label: "All evidence is current (not expired)",
    category: "Evidence",
    completed:
      evidence.length > 0 &&
      evidence.every((e) => e.status === "current"),
  });

  // Policies
  const approvedPolicies = policies.filter(
    (p) => p.status === "approved"
  ).length;
  const requiredPolicies = 3; // Minimum recommended

  checklist.push({
    id: "policies-created",
    label: `Create at least ${requiredPolicies} policies`,
    category: "Policies",
    completed: policies.length >= requiredPolicies,
    progress: Math.min(
      100,
      Math.round((policies.length / requiredPolicies) * 100)
    ),
  });

  checklist.push({
    id: "policies-approved",
    label: "Approve all policies",
    category: "Policies",
    completed:
      policies.length > 0 && approvedPolicies === policies.length,
    progress:
      policies.length > 0
        ? Math.round((approvedPolicies / policies.length) * 100)
        : 0,
  });

  // Risk management
  checklist.push({
    id: "risks-identified",
    label: "Identify and document risks",
    category: "Risk Management",
    completed: risks.length > 0,
  });

  const mitigatedRisks = risks.filter(
    (r) => r.status === "mitigated" || r.status === "accepted"
  ).length;

  checklist.push({
    id: "risks-addressed",
    label: "Address all identified risks",
    category: "Risk Management",
    completed: risks.length > 0 && mitigatedRisks === risks.length,
    progress:
      risks.length > 0
        ? Math.round((mitigatedRisks / risks.length) * 100)
        : 0,
  });

  // Calculate overall readiness
  const completedItems = checklist.filter((item) => item.completed).length;
  const readinessScore = Math.round(
    (completedItems / checklist.length) * 100
  );

  // Per-framework breakdown
  const frameworkBreakdown = selectedFrameworks.map((fw) => {
    const fwControls = controls.filter((c) => c.framework === fw);
    const fwCompliant = fwControls.filter(
      (c) => c.status === "compliant"
    ).length;
    const fwAssessed = fwControls.filter(
      (c) => c.status !== "not_started"
    ).length;
    const fwWithEvidence = fwControls.filter((c) =>
      evidence.some((e) => e.controlId === c.id)
    ).length;

    return {
      framework: fw,
      totalControls: fwControls.length,
      compliant: fwCompliant,
      assessed: fwAssessed,
      withEvidence: fwWithEvidence,
      compliancePercentage:
        fwControls.length > 0
          ? Math.round((fwCompliant / fwControls.length) * 100)
          : 0,
    };
  });

  return NextResponse.json({
    readinessScore,
    checklist,
    frameworkBreakdown,
    summary: {
      totalControls,
      compliantControls,
      totalEvidence: evidence.length,
      totalPolicies: policies.length,
      approvedPolicies,
      totalRisks: risks.length,
      mitigatedRisks,
    },
  });
  } catch (error) {
    return handleApiError(error);
  }
}
