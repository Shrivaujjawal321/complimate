import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const risks = await prisma.risk.findMany({
      where: { orgId: user.orgId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(risks);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const body = await request.json();
    const { title, description, likelihood, impact, mitigation, owner } = body;

    const risk = await prisma.risk.create({
      data: {
        orgId: user.orgId,
        title,
        description,
        likelihood,
        impact,
        mitigation,
        owner,
        status: "identified",
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "created",
        entity: "risk",
        entityId: risk.id,
        details: `Created risk: ${title}`,
      },
    });

    return NextResponse.json(risk, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
