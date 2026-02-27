import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { analyzeGapAssessment } from "@/lib/mock-ai";
import { handleApiError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await request.json();
  const { framework } = body;

  if (!framework) {
    return NextResponse.json(
      { error: "Framework is required" },
      { status: 400 }
    );
  }

  const controls = await prisma.control.findMany({
    where: { orgId: user.orgId, framework },
    include: { evidence: { select: { id: true } } },
  });

  if (controls.length === 0) {
    return NextResponse.json(
      { error: "No controls found for the specified framework" },
      { status: 404 }
    );
  }

  const results = analyzeGapAssessment(controls, framework);

  // Summary statistics
  const summary = {
    totalControls: controls.length,
    compliant: controls.filter((c) => c.status === "compliant").length,
    nonCompliant: controls.filter((c) => c.status === "non_compliant").length,
    inProgress: controls.filter((c) => c.status === "in_progress").length,
    notStarted: controls.filter((c) => c.status === "not_started").length,
    criticalGaps: results.filter((r) => r.gapSeverity === "critical").length,
    highGaps: results.filter((r) => r.gapSeverity === "high").length,
    mediumGaps: results.filter((r) => r.gapSeverity === "medium").length,
    lowGaps: results.filter((r) => r.gapSeverity === "low").length,
  };

  await prisma.auditLog.create({
    data: {
      orgId: user.orgId,
      userId: user.id,
      action: "analyzed",
      entity: "gap-analysis",
      details: `Ran gap analysis for ${framework}: ${summary.criticalGaps} critical, ${summary.highGaps} high gaps found`,
    },
  });

  return NextResponse.json({ framework, summary, gaps: results });
  } catch (error) {
    return handleApiError(error);
  }
}
