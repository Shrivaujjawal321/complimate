import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const policies = await prisma.policy.findMany({
      where: { orgId: user.orgId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(policies);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const body = await request.json();
    const { title, content } = body;

    const policy = await prisma.policy.create({
      data: {
        orgId: user.orgId,
        title,
        content: content || "",
        status: "draft",
        aiGenerated: false,
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId: user.orgId,
        userId: user.id,
        action: "created",
        entity: "policy",
        entityId: policy.id,
        details: `Created policy: ${title}`,
      },
    });

    return NextResponse.json(policy, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
