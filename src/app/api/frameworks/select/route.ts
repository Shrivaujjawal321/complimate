import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { FRAMEWORKS } from "@/lib/frameworks";
import { handleApiError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await request.json();
  const { frameworkIds } = body as { frameworkIds: string[] };

  if (!Array.isArray(frameworkIds)) {
    return NextResponse.json(
      { error: "frameworkIds must be an array" },
      { status: 400 }
    );
  }

  // Update org with selected frameworks
  await prisma.organization.update({
    where: { id: user.orgId },
    data: { selectedFrameworks: JSON.stringify(frameworkIds) },
  });

  // For each newly selected framework, seed controls if they don't exist
  for (const fwId of frameworkIds) {
    const framework = FRAMEWORKS.find((f) => f.id === fwId);
    if (!framework) continue;

    // Check if controls already exist for this framework
    const existingCount = await prisma.control.count({
      where: { orgId: user.orgId, framework: fwId },
    });

    if (existingCount === 0) {
      // Seed controls
      await prisma.control.createMany({
        data: framework.controls.map((ctrl) => ({
          orgId: user.orgId,
          framework: fwId,
          controlId: ctrl.controlId,
          title: ctrl.title,
          description: ctrl.description,
          category: ctrl.category,
          status: "not_started",
        })),
      });
    }
  }

  await prisma.auditLog.create({
    data: {
      orgId: user.orgId,
      userId: user.id,
      action: "updated",
      entity: "organization",
      entityId: user.orgId,
      details: `Updated selected frameworks: ${frameworkIds.join(", ")}`,
    },
  });

  return NextResponse.json({ success: true, frameworks: frameworkIds });
  } catch (error) {
    return handleApiError(error);
  }
}
