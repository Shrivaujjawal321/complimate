import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { generatePolicy, POLICY_TYPES } from "@/lib/mock-ai";
import { handleApiError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await request.json();
  const { type, framework } = body;

  const policyType = POLICY_TYPES.find((p) => p.id === type);
  if (!policyType) {
    return NextResponse.json(
      { error: "Invalid policy type" },
      { status: 400 }
    );
  }

  const content = generatePolicy(type, user.orgName, framework);

  const policy = await prisma.policy.create({
    data: {
      orgId: user.orgId,
      title: policyType.title,
      content,
      status: "draft",
      aiGenerated: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      orgId: user.orgId,
      userId: user.id,
      action: "ai_generated",
      entity: "policy",
      entityId: policy.id,
      details: `AI-generated policy: ${policyType.title}`,
    },
  });

  return NextResponse.json(policy, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
