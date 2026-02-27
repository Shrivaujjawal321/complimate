import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { assessRiskAutomatically } from "@/lib/mock-ai";
import { handleApiError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await request.json();
  const { riskId, description } = body;

  if (!description) {
    return NextResponse.json(
      { error: "Risk description is required" },
      { status: 400 }
    );
  }

  const assessment = assessRiskAutomatically(description);

  // If a riskId is provided, update the risk with the assessment
  if (riskId) {
    const risk = await prisma.risk.findFirst({
      where: { id: riskId, orgId: user.orgId },
    });

    if (!risk) {
      return NextResponse.json({ error: "Risk not found" }, { status: 404 });
    }

    const updatedRisk = await prisma.risk.update({
      where: { id: riskId },
      data: {
        likelihood: assessment.likelihood,
        impact: assessment.impact,
        mitigation: assessment.suggestedMitigation,
        status: "assessing",
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "auto-assessed",
        entity: "risk",
        entityId: riskId,
        details: `AI auto-assessed risk "${risk.title}": ${assessment.riskLevel} risk (likelihood: ${assessment.likelihood}, impact: ${assessment.impact})`,
      },
    });

    return NextResponse.json({ assessment, risk: updatedRisk });
  }

  return NextResponse.json({ assessment });
  } catch (error) {
    return handleApiError(error);
  }
}
