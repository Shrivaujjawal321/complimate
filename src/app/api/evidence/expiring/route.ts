import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const now = new Date();
  const thirtyDaysFromNow = new Date(
    now.getTime() + 30 * 24 * 60 * 60 * 1000
  );

  // Fetch evidence with expiration dates within the next 30 days
  const expiringEvidence = await prisma.evidence.findMany({
    where: {
      orgId: user.orgId,
      expiresAt: {
        lte: thirtyDaysFromNow,
      },
    },
    include: {
      control: {
        select: {
          id: true,
          controlId: true,
          title: true,
          framework: true,
        },
      },
    },
    orderBy: { expiresAt: "asc" },
  });

  const items = expiringEvidence.map((e) => {
    const expiresAt = e.expiresAt ? new Date(e.expiresAt) : null;
    const daysUntilExpiry = expiresAt
      ? Math.ceil(
          (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        )
      : null;

    return {
      id: e.id,
      title: e.title,
      type: e.type,
      source: e.source,
      status: e.status,
      expiresAt: e.expiresAt,
      daysUntilExpiry,
      isExpired: daysUntilExpiry !== null && daysUntilExpiry <= 0,
      control: e.control
        ? {
            id: e.control.id,
            controlId: e.control.controlId,
            title: e.control.title,
            framework: e.control.framework,
          }
        : null,
    };
  });

  const expired = items.filter((i) => i.isExpired);
  const expiringSoon = items.filter((i) => !i.isExpired);

  return NextResponse.json({
    expired,
    expiringSoon,
    summary: {
      totalExpiring: items.length,
      alreadyExpired: expired.length,
      expiringWithin7Days: items.filter(
        (i) =>
          !i.isExpired &&
          i.daysUntilExpiry !== null &&
          i.daysUntilExpiry <= 7
      ).length,
      expiringWithin30Days: expiringSoon.length,
    },
  });
  } catch (error) {
    return handleApiError(error);
  }
}
