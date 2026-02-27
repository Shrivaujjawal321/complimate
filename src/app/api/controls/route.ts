import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const { searchParams } = new URL(request.url);
    const framework = searchParams.get("framework");
    const status = searchParams.get("status");
    const category = searchParams.get("category");

    const where: Record<string, unknown> = { orgId: user.orgId };
    if (framework) where.framework = framework;
    if (status) where.status = status;
    if (category) where.category = category;

    const controls = await prisma.control.findMany({
      where,
      include: {
        evidence: true,
      },
      orderBy: [{ framework: "asc" }, { controlId: "asc" }],
    });

    return NextResponse.json(controls);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const body = await request.json();
    const { framework, controlId, title, description, category } = body;

    const control = await prisma.control.create({
      data: {
        orgId: user.orgId,
        framework,
        controlId,
        title,
        description,
        category,
        status: "not_started",
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "created",
        entity: "control",
        entityId: control.id,
        details: `Created control ${controlId}: ${title}`,
      },
    });

    return NextResponse.json(control, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
