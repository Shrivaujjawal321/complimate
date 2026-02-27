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

    const control = await prisma.control.findFirst({
      where: { id, orgId: user.orgId },
      include: { evidence: true },
    });

    if (!control) {
      return NextResponse.json({ error: "Control not found" }, { status: 404 });
    }

    return NextResponse.json(control);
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

    const existing = await prisma.control.findFirst({
      where: { id, orgId: user.orgId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Control not found" }, { status: 404 });
    }

    const control = await prisma.control.update({
      where: { id },
      data: {
        status: body.status ?? existing.status,
        notes: body.notes ?? existing.notes,
        owner: body.owner ?? existing.owner,
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "updated",
        entity: "control",
        entityId: control.id,
        details: `Updated control ${control.controlId}${body.status ? ` status to ${body.status}` : ""}`,
      },
    });

    return NextResponse.json(control);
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

    const existing = await prisma.control.findFirst({
      where: { id, orgId: user.orgId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Control not found" }, { status: 404 });
    }

    await prisma.control.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "deleted",
        entity: "control",
        entityId: id,
        details: `Deleted control ${existing.controlId}`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
