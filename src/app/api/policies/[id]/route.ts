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

    const policy = await prisma.policy.findFirst({
      where: { id, orgId: user.orgId },
    });

    if (!policy) {
      return NextResponse.json({ error: "Policy not found" }, { status: 404 });
    }

    return NextResponse.json(policy);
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

    const existing = await prisma.policy.findFirst({
      where: { id, orgId: user.orgId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Policy not found" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.content !== undefined) updateData.content = body.content;
    if (body.status !== undefined) {
      updateData.status = body.status;
      if (body.status === "approved") {
        updateData.approvedBy = user.name;
        updateData.approvedAt = new Date();
        updateData.version = existing.version + 1;
      }
    }

    const policy = await prisma.policy.update({
      where: { id },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "updated",
        entity: "policy",
        entityId: policy.id,
        details: `Updated policy: ${policy.title}${body.status ? ` (status: ${body.status})` : ""}`,
      },
    });

    return NextResponse.json(policy);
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

    const existing = await prisma.policy.findFirst({
      where: { id, orgId: user.orgId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Policy not found" }, { status: 404 });
    }

    await prisma.policy.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "deleted",
        entity: "policy",
        entityId: id,
        details: `Deleted policy: ${existing.title}`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
