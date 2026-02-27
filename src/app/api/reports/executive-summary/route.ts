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
    prisma.control.findMany({ where: { orgId } }),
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

  // Key metrics
  const approvedPolicies = policies.filter(
    (p) => p.status === "approved"
  ).length;
  const mitigatedRisks = risks.filter(
    (r) => r.status === "mitigated" || r.status === "accepted"
  ).length;
  const criticalRisks = risks.filter(
    (r) => r.likelihood === "critical" || r.impact === "critical"
  ).length;
  const controlsWithEvidence = controls.filter((c) =>
    evidence.some((e) => e.controlId === c.id)
  ).length;

  // Compliance by framework
  const frameworkBars = selectedFrameworks
    .map((fw) => {
      const fwControls = controls.filter((c) => c.framework === fw);
      const fwCompliant = fwControls.filter(
        (c) => c.status === "compliant"
      ).length;
      const fwPct =
        fwControls.length > 0
          ? Math.round((fwCompliant / fwControls.length) * 100)
          : 0;
      const color =
        fwPct >= 80 ? "#059669" : fwPct >= 50 ? "#f59e0b" : "#dc2626";

      return `
      <div style="margin:8px 0;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <span style="font-size:14px;font-weight:600;color:#1e293b;">${frameworkNames[fw] || fw}</span>
          <span style="font-size:14px;font-weight:700;color:${color};">${fwPct}%</span>
        </div>
        <div style="height:12px;background:#e2e8f0;border-radius:6px;overflow:hidden;">
          <div style="height:100%;background:${color};border-radius:6px;width:${fwPct}%;transition:width 0.5s;"></div>
        </div>
        <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${fwCompliant} of ${fwControls.length} controls compliant</div>
      </div>`;
    })
    .join("");

  // Risk summary
  const riskSummary = [
    { level: "Critical", count: risks.filter((r) => r.likelihood === "critical" || r.impact === "critical").length, color: "#dc2626", bg: "#fee2e2" },
    { level: "High", count: risks.filter((r) => (r.likelihood === "high" || r.impact === "high") && r.likelihood !== "critical" && r.impact !== "critical").length, color: "#ea580c", bg: "#ffedd5" },
    { level: "Medium", count: risks.filter((r) => r.likelihood === "medium" && r.impact === "medium").length, color: "#d97706", bg: "#fef3c7" },
    { level: "Low", count: risks.filter((r) => r.likelihood === "low" && r.impact === "low").length, color: "#059669", bg: "#d1fae5" },
  ];

  const riskBadges = riskSummary
    .map(
      (r) => `
    <div style="display:inline-block;padding:6px 16px;border-radius:20px;background:${r.bg};margin:4px;">
      <span style="font-weight:700;color:${r.color};">${r.count}</span>
      <span style="font-size:12px;color:${r.color};margin-left:4px;">${r.level}</span>
    </div>`
    )
    .join("");

  // Determine overall status
  let statusLabel = "Needs Improvement";
  let statusColor = "#dc2626";
  let statusBg = "#fee2e2";
  if (overallCompliance >= 80) {
    statusLabel = "On Track";
    statusColor = "#059669";
    statusBg = "#d1fae5";
  } else if (overallCompliance >= 50) {
    statusLabel = "In Progress";
    statusColor = "#d97706";
    statusBg = "#fef3c7";
  }

  // Top recommendations
  const recommendations: string[] = [];
  if (overallCompliance < 80) {
    recommendations.push(
      `Increase overall compliance from ${overallCompliance}% to 80%+ target by addressing ${totalControls - compliantControls} remaining controls.`
    );
  }
  if (criticalRisks > 0) {
    recommendations.push(
      `Address ${criticalRisks} critical risk(s) that require immediate mitigation.`
    );
  }
  if (approvedPolicies < policies.length) {
    recommendations.push(
      `Approve ${policies.length - approvedPolicies} outstanding policy/policies to strengthen governance posture.`
    );
  }
  if (controlsWithEvidence < totalControls) {
    recommendations.push(
      `Upload evidence for ${totalControls - controlsWithEvidence} control(s) currently lacking supporting documentation.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push("Continue maintaining current compliance posture and refresh evidence as needed.");
  }

  const recommendationsHtml = recommendations
    .map(
      (r, i) => `
    <div style="display:flex;gap:12px;align-items:flex-start;margin:8px 0;">
      <div style="width:24px;height:24px;border-radius:50%;background:#059669;color:white;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;">${i + 1}</div>
      <p style="font-size:14px;color:#374151;margin:0;line-height:1.5;">${r}</p>
    </div>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Executive Summary - ${orgName}</title>
  <style>
    @media print { body { margin: 0; } }
    body { font-family: Arial, sans-serif; color: #1e293b; margin: 0; padding: 0; }
  </style>
</head>
<body>
  <div style="max-width:800px;margin:0 auto;padding:40px 20px;">
    <!-- Header -->
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #059669;padding-bottom:20px;margin-bottom:32px;">
      <div>
        <h1 style="color:#059669;font-size:24px;margin:0;">Executive Summary</h1>
        <p style="color:#64748b;font-size:14px;margin:4px 0 0;">${orgName} - Compliance Posture</p>
      </div>
      <div style="text-align:right;">
        <p style="color:#94a3b8;font-size:13px;margin:0;">${date}</p>
        <div style="display:inline-block;padding:4px 12px;border-radius:12px;background:${statusBg};margin-top:4px;">
          <span style="font-size:12px;font-weight:700;color:${statusColor};">${statusLabel}</span>
        </div>
      </div>
    </div>

    <!-- Key Metrics -->
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin-bottom:32px;">
      <div style="background:linear-gradient(135deg,#059669,#047857);padding:24px;border-radius:12px;text-align:center;color:white;">
        <div style="font-size:48px;font-weight:800;">${overallCompliance}%</div>
        <div style="font-size:14px;opacity:0.9;">Overall Compliance</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div style="background:#f8fafc;padding:16px;border-radius:8px;text-align:center;border:1px solid #e2e8f0;">
          <div style="font-size:28px;font-weight:700;color:#1e293b;">${totalControls}</div>
          <div style="font-size:11px;color:#6b7280;">Controls</div>
        </div>
        <div style="background:#f8fafc;padding:16px;border-radius:8px;text-align:center;border:1px solid #e2e8f0;">
          <div style="font-size:28px;font-weight:700;color:#1e293b;">${evidence.length}</div>
          <div style="font-size:11px;color:#6b7280;">Evidence</div>
        </div>
        <div style="background:#f8fafc;padding:16px;border-radius:8px;text-align:center;border:1px solid #e2e8f0;">
          <div style="font-size:28px;font-weight:700;color:#1e293b;">${policies.length}</div>
          <div style="font-size:11px;color:#6b7280;">Policies</div>
        </div>
        <div style="background:#f8fafc;padding:16px;border-radius:8px;text-align:center;border:1px solid #e2e8f0;">
          <div style="font-size:28px;font-weight:700;color:#1e293b;">${risks.length}</div>
          <div style="font-size:11px;color:#6b7280;">Risks</div>
        </div>
      </div>
    </div>

    <!-- Framework Compliance -->
    <div style="margin-bottom:32px;">
      <h2 style="color:#1e293b;font-size:18px;margin-bottom:16px;">Framework Compliance</h2>
      ${frameworkBars || '<p style="color:#94a3b8;font-size:13px;">No frameworks selected.</p>'}
    </div>

    <!-- Risk Overview -->
    <div style="margin-bottom:32px;">
      <h2 style="color:#1e293b;font-size:18px;margin-bottom:16px;">Risk Overview</h2>
      <div style="margin-bottom:12px;">
        ${riskBadges}
      </div>
      <div style="display:flex;gap:16px;">
        <div style="flex:1;background:#f8fafc;padding:12px;border-radius:8px;border:1px solid #e2e8f0;">
          <div style="font-size:12px;color:#6b7280;">Total Risks</div>
          <div style="font-size:20px;font-weight:700;color:#1e293b;">${risks.length}</div>
        </div>
        <div style="flex:1;background:#f0fdf4;padding:12px;border-radius:8px;border:1px solid #bbf7d0;">
          <div style="font-size:12px;color:#6b7280;">Mitigated/Accepted</div>
          <div style="font-size:20px;font-weight:700;color:#059669;">${mitigatedRisks}</div>
        </div>
        <div style="flex:1;background:#fef3c7;padding:12px;border-radius:8px;border:1px solid #fde68a;">
          <div style="font-size:12px;color:#6b7280;">Outstanding</div>
          <div style="font-size:20px;font-weight:700;color:#d97706;">${risks.length - mitigatedRisks}</div>
        </div>
      </div>
    </div>

    <!-- Key Indicators -->
    <div style="margin-bottom:32px;">
      <h2 style="color:#1e293b;font-size:18px;margin-bottom:16px;">Key Indicators</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e2e8f0;border-radius:8px;">
          <div style="width:8px;height:8px;border-radius:50%;background:${approvedPolicies === policies.length && policies.length > 0 ? '#059669' : '#f59e0b'};"></div>
          <div>
            <div style="font-size:13px;color:#374151;">Policies Approved</div>
            <div style="font-size:12px;color:#6b7280;">${approvedPolicies}/${policies.length}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e2e8f0;border-radius:8px;">
          <div style="width:8px;height:8px;border-radius:50%;background:${controlsWithEvidence === totalControls && totalControls > 0 ? '#059669' : '#f59e0b'};"></div>
          <div>
            <div style="font-size:13px;color:#374151;">Controls with Evidence</div>
            <div style="font-size:12px;color:#6b7280;">${controlsWithEvidence}/${totalControls}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e2e8f0;border-radius:8px;">
          <div style="width:8px;height:8px;border-radius:50%;background:${criticalRisks === 0 ? '#059669' : '#dc2626'};"></div>
          <div>
            <div style="font-size:13px;color:#374151;">Critical Risks</div>
            <div style="font-size:12px;color:#6b7280;">${criticalRisks} outstanding</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e2e8f0;border-radius:8px;">
          <div style="width:8px;height:8px;border-radius:50%;background:${selectedFrameworks.length > 0 ? '#059669' : '#dc2626'};"></div>
          <div>
            <div style="font-size:13px;color:#374151;">Frameworks Active</div>
            <div style="font-size:12px;color:#6b7280;">${selectedFrameworks.length} selected</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recommendations -->
    <div style="margin-bottom:32px;">
      <h2 style="color:#1e293b;font-size:18px;margin-bottom:16px;">Recommendations</h2>
      ${recommendationsHtml}
    </div>

    <!-- Footer -->
    <div style="margin-top:48px;padding-top:16px;border-top:2px solid #e2e8f0;text-align:center;">
      <p style="color:#94a3b8;font-size:12px;">
        Generated by CompliMate on ${date} | Confidential - Executive Use Only
      </p>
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
      details: "Generated executive summary report",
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
