import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const { searchParams } = new URL(request.url);
    const source = searchParams.get("source");
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const controlId = searchParams.get("controlId");

    const where: Record<string, unknown> = { orgId: user.orgId };
    if (source) where.source = source;
    if (type) where.type = type;
    if (status) where.status = status;
    if (controlId) where.controlId = controlId;

    const evidence = await prisma.evidence.findMany({
      where,
      include: { control: true },
      orderBy: { collectedAt: "desc" },
    });

    return NextResponse.json(evidence);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const body = await request.json();
    const { controlId, type, source, title, description, artifactUrl } = body;

    const evidence = await prisma.evidence.create({
      data: {
        orgId: user.orgId,
        controlId: controlId || null,
        type,
        source,
        title,
        description,
        artifactUrl,
        status: "current",
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "uploaded",
        entity: "evidence",
        entityId: evidence.id,
        details: `Uploaded evidence: ${title}`,
      },
    });

    return NextResponse.json(evidence, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
