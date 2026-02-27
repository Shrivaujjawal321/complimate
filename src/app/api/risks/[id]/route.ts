import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const { id } = await params;

    const risk = await prisma.risk.findFirst({
      where: { id, orgId: user.orgId },
    });

    if (!risk) {
      return NextResponse.json({ error: "Risk not found" }, { status: 404 });
    }

    return NextResponse.json(risk);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.risk.findFirst({
      where: { id, orgId: user.orgId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Risk not found" }, { status: 404 });
    }

    const risk = await prisma.risk.update({
      where: { id },
      data: {
        title: body.title ?? existing.title,
        description: body.description ?? existing.description,
        likelihood: body.likelihood ?? existing.likelihood,
        impact: body.impact ?? existing.impact,
        status: body.status ?? existing.status,
        mitigation: body.mitigation ?? existing.mitigation,
        owner: body.owner ?? existing.owner,
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "updated",
        entity: "risk",
        entityId: risk.id,
        details: `Updated risk: ${risk.title}`,
      },
    });

    return NextResponse.json(risk);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const { id } = await params;

    const existing = await prisma.risk.findFirst({
      where: { id, orgId: user.orgId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Risk not found" }, { status: 404 });
    }

    await prisma.risk.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "deleted",
        entity: "risk",
        entityId: id,
        details: `Deleted risk: ${existing.title}`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
