import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const orgId = user.orgId;

  const [controls, evidence, policies, risks, org] = await Promise.all([
    prisma.control.findMany({ where: { orgId }, include: { evidence: true } }),
    prisma.evidence.findMany({ where: { orgId } }),
    prisma.policy.findMany({ where: { orgId } }),
    prisma.risk.findMany({ where: { orgId } }),
    prisma.organization.findUnique({ where: { id: orgId } }),
  ]);

  const selectedFrameworks: string[] = JSON.parse(
    org?.selectedFrameworks || "[]"
  );
  const orgName = org?.name || "Organization";
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const totalControls = controls.length;
  const compliantControls = controls.filter(
    (c) => c.status === "compliant"
  ).length;
  const overallCompliance =
    totalControls > 0
      ? Math.round((compliantControls / totalControls) * 100)
      : 0;

  const frameworkNames: Record<string, string> = {
    soc2: "SOC 2 Type II",
    gdpr: "GDPR",
    iso27001: "ISO/IEC 27001:2022",
  };

  // Build per-framework sections
  const frameworkSections = selectedFrameworks
    .map((fw) => {
      const fwControls = controls.filter((c) => c.framework === fw);
      const fwCompliant = fwControls.filter(
        (c) => c.status === "compliant"
      ).length;
      const fwInProgress = fwControls.filter(
        (c) => c.status === "in_progress"
      ).length;
      const fwNotStarted = fwControls.filter(
        (c) => c.status === "not_started"
      ).length;
      const fwNonCompliant = fwControls.filter(
        (c) => c.status === "non_compliant"
      ).length;
      const fwPct = fwControls.length > 0
        ? Math.round((fwCompliant / fwControls.length) * 100)
        : 0;

      const controlRows = fwControls
        .map(
          (c) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${c.controlId}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${c.title}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${c.category}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">
            <span style="padding:2px 8px;border-radius:4px;font-size:12px;font-weight:600;${
              c.status === "compliant"
                ? "background:#d1fae5;color:#065f46"
                : c.status === "in_progress"
                  ? "background:#dbeafe;color:#1e40af"
                  : c.status === "non_compliant"
                    ? "background:#fee2e2;color:#991b1b"
                    : "background:#f1f5f9;color:#475569"
            }">${c.status.replace("_", " ")}</span>
          </td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;text-align:center;">${c.evidence.length}</td>
        </tr>`
        )
        .join("");

      return `
      <div style="margin:32px 0;page-break-inside:avoid;">
        <h2 style="color:#1e293b;font-size:20px;border-bottom:2px solid #059669;padding-bottom:8px;">
          ${frameworkNames[fw] || fw}
        </h2>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:16px 0;">
          <div style="background:#f0fdf4;padding:12px;border-radius:6px;text-align:center;">
            <div style="font-size:24px;font-weight:700;color:#059669;">${fwCompliant}</div>
            <div style="font-size:11px;color:#6b7280;">Compliant</div>
          </div>
          <div style="background:#eff6ff;padding:12px;border-radius:6px;text-align:center;">
            <div style="font-size:24px;font-weight:700;color:#3b82f6;">${fwInProgress}</div>
            <div style="font-size:11px;color:#6b7280;">In Progress</div>
          </div>
          <div style="background:#f1f5f9;padding:12px;border-radius:6px;text-align:center;">
            <div style="font-size:24px;font-weight:700;color:#64748b;">${fwNotStarted}</div>
            <div style="font-size:11px;color:#6b7280;">Not Started</div>
          </div>
          <div style="background:#fee2e2;padding:12px;border-radius:6px;text-align:center;">
            <div style="font-size:24px;font-weight:700;color:#dc2626;">${fwNonCompliant}</div>
            <div style="font-size:11px;color:#6b7280;">Non-Compliant</div>
          </div>
        </div>
        <div style="background:#f8fafc;padding:8px 12px;border-radius:6px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:13px;color:#64748b;">Compliance:</span>
            <div style="flex:1;height:8px;background:#e2e8f0;border-radius:4px;overflow:hidden;">
              <div style="height:100%;background:#059669;border-radius:4px;width:${fwPct}%;"></div>
            </div>
            <span style="font-size:13px;font-weight:600;color:#059669;">${fwPct}%</span>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Control ID</th>
              <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Title</th>
              <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Category</th>
              <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Status</th>
              <th style="padding:8px 12px;text-align:center;font-size:11px;color:#64748b;text-transform:uppercase;">Evidence</th>
            </tr>
          </thead>
          <tbody>
            ${controlRows}
          </tbody>
        </table>
      </div>`;
    })
    .join("");

  // Risk section
  const riskRows = risks
    .map(
      (r) => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${r.title}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">
        <span style="padding:2px 8px;border-radius:4px;font-size:12px;font-weight:600;${
          r.likelihood === "critical"
            ? "background:#fee2e2;color:#991b1b"
            : r.likelihood === "high"
              ? "background:#ffedd5;color:#9a3412"
              : r.likelihood === "medium"
                ? "background:#fef3c7;color:#92400e"
                : "background:#d1fae5;color:#065f46"
        }">${r.likelihood}</span>
      </td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">
        <span style="padding:2px 8px;border-radius:4px;font-size:12px;font-weight:600;${
          r.impact === "critical"
            ? "background:#fee2e2;color:#991b1b"
            : r.impact === "high"
              ? "background:#ffedd5;color:#9a3412"
              : r.impact === "medium"
                ? "background:#fef3c7;color:#92400e"
                : "background:#d1fae5;color:#065f46"
        }">${r.impact}</span>
      </td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${r.status}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${r.owner || "Unassigned"}</td>
    </tr>`
    )
    .join("");

  // Policy section
  const policyRows = policies
    .map(
      (p) => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${p.title}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">v${p.version}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">
        <span style="padding:2px 8px;border-radius:4px;font-size:12px;font-weight:600;${
          p.status === "approved"
            ? "background:#d1fae5;color:#065f46"
            : p.status === "draft"
              ? "background:#f1f5f9;color:#475569"
              : p.status === "review"
                ? "background:#dbeafe;color:#1e40af"
                : "background:#f1f5f9;color:#475569"
        }">${p.status}</span>
      </td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${p.aiGenerated ? "Yes" : "No"}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${new Date(p.updatedAt).toLocaleDateString()}</td>
    </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Compliance Report - ${orgName}</title>
  <style>
    @media print { body { margin: 0; } .page-break { page-break-before: always; } }
    body { font-family: Arial, sans-serif; color: #1e293b; margin: 0; padding: 0; }
  </style>
</head>
<body>
  <div style="max-width:900px;margin:0 auto;padding:40px 20px;">
    <!-- Header -->
    <div style="text-align:center;margin-bottom:40px;border-bottom:3px solid #059669;padding-bottom:24px;">
      <h1 style="color:#059669;font-size:28px;margin:0;">Comprehensive Compliance Report</h1>
      <p style="color:#64748b;font-size:16px;margin:8px 0 0;">${orgName}</p>
      <p style="color:#94a3b8;font-size:13px;margin:4px 0 0;">Generated on ${date}</p>
    </div>

    <!-- Executive Summary -->
    <div style="margin-bottom:32px;">
      <h2 style="color:#1e293b;font-size:20px;border-bottom:2px solid #059669;padding-bottom:8px;">Executive Summary</h2>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:16px 0;">
        <div style="background:#f0fdf4;padding:16px;border-radius:8px;text-align:center;border:1px solid #bbf7d0;">
          <div style="font-size:32px;font-weight:700;color:#059669;">${overallCompliance}%</div>
          <div style="font-size:12px;color:#6b7280;">Overall Compliance</div>
        </div>
        <div style="background:#f8fafc;padding:16px;border-radius:8px;text-align:center;border:1px solid #e2e8f0;">
          <div style="font-size:32px;font-weight:700;color:#1e293b;">${totalControls}</div>
          <div style="font-size:12px;color:#6b7280;">Total Controls</div>
        </div>
        <div style="background:#f8fafc;padding:16px;border-radius:8px;text-align:center;border:1px solid #e2e8f0;">
          <div style="font-size:32px;font-weight:700;color:#1e293b;">${evidence.length}</div>
          <div style="font-size:12px;color:#6b7280;">Evidence Items</div>
        </div>
        <div style="background:#f8fafc;padding:16px;border-radius:8px;text-align:center;border:1px solid #e2e8f0;">
          <div style="font-size:32px;font-weight:700;color:#1e293b;">${risks.length}</div>
          <div style="font-size:12px;color:#6b7280;">Identified Risks</div>
        </div>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.6;">
        This report provides a comprehensive overview of ${orgName}'s compliance posture across
        ${selectedFrameworks.length} framework(s). As of ${date}, the organization has achieved
        ${overallCompliance}% overall compliance with ${compliantControls} out of ${totalControls}
        controls fully implemented and compliant. ${policies.length} policies have been documented
        and ${risks.length} risks have been identified in the risk register.
      </p>
    </div>

    <!-- Framework Details -->
    ${frameworkSections}

    <!-- Policies -->
    <div class="page-break" style="margin:32px 0;">
      <h2 style="color:#1e293b;font-size:20px;border-bottom:2px solid #059669;padding-bottom:8px;">Policies</h2>
      <p style="color:#475569;font-size:14px;">
        ${policies.length} policies documented. ${policies.filter((p) => p.status === "approved").length} approved,
        ${policies.filter((p) => p.status === "draft").length} in draft.
      </p>
      ${policies.length > 0 ? `
      <table style="width:100%;border-collapse:collapse;margin-top:12px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Title</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Version</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Status</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">AI Generated</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Last Updated</th>
          </tr>
        </thead>
        <tbody>${policyRows}</tbody>
      </table>` : '<p style="color:#94a3b8;font-size:13px;">No policies documented yet.</p>'}
    </div>

    <!-- Risk Register -->
    <div style="margin:32px 0;">
      <h2 style="color:#1e293b;font-size:20px;border-bottom:2px solid #059669;padding-bottom:8px;">Risk Register</h2>
      <p style="color:#475569;font-size:14px;">
        ${risks.length} risks identified. ${risks.filter((r) => r.status === "mitigated" || r.status === "accepted").length} addressed.
      </p>
      ${risks.length > 0 ? `
      <table style="width:100%;border-collapse:collapse;margin-top:12px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Risk</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Likelihood</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Impact</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Status</th>
            <th style="padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;">Owner</th>
          </tr>
        </thead>
        <tbody>${riskRows}</tbody>
      </table>` : '<p style="color:#94a3b8;font-size:13px;">No risks documented yet.</p>'}
    </div>

    <!-- Footer -->
    <div style="margin-top:48px;padding-top:16px;border-top:2px solid #e2e8f0;text-align:center;">
      <p style="color:#94a3b8;font-size:12px;">
        This report was generated by CompliMate on ${date}.
        It represents a point-in-time snapshot of the organization's compliance posture.
      </p>
      <p style="color:#94a3b8;font-size:11px;">Confidential - For Internal Use Only</p>
    </div>
  </div>
</body>
</html>`;

  await prisma.auditLog.create({
    data: {
      orgId: user.orgId,
      userId: user.id,
      action: "generated",
      entity: "report",
      details: "Generated comprehensive compliance report",
    },
  });

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html",
    },
  });
  } catch (error) {
    return handleApiError(error);
  }
}
