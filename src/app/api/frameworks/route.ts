import { NextResponse } from "next/server";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { FRAMEWORKS } from "@/lib/frameworks";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const org = await prisma.organization.findUnique({
    where: { id: user.orgId },
  });

  const selectedFrameworks: string[] = JSON.parse(
    org?.selectedFrameworks || "[]"
  );

  // Get control counts per framework
  const controls = await prisma.control.findMany({
    where: { orgId: user.orgId },
  });

  const frameworks = FRAMEWORKS.map((fw) => {
    const fwControls = controls.filter((c) => c.framework === fw.id);
    const compliant = fwControls.filter(
      (c) => c.status === "compliant"
    ).length;

    return {
      id: fw.id,
      name: fw.name,
      shortName: fw.shortName,
      description: fw.description,
      color: fw.color,
      controlCount: fw.controls.length,
      selected: selectedFrameworks.includes(fw.id),
      activeControls: fwControls.length,
      compliantControls: compliant,
      compliance:
        fwControls.length > 0
          ? Math.round((compliant / fwControls.length) * 100)
          : 0,
    };
  });

  return NextResponse.json(frameworks);
  } catch (error) {
    return handleApiError(error);
  }
}
