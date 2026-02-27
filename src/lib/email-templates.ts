// Email templates for compliance notifications
// These templates generate HTML email content for various compliance alerts

export interface EmailTemplateData {
  orgName: string;
  recipientName: string;
  [key: string]: unknown;
}

export function complianceAlertEmail(data: EmailTemplateData & {
  alertType: string;
  alertTitle: string;
  alertMessage: string;
  actionUrl?: string;
}): { subject: string; html: string } {
  return {
    subject: `[CompliMate] Compliance Alert: ${data.alertTitle}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f8fafc;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background-color:#ffffff;border-radius:8px;border:1px solid #e2e8f0;overflow:hidden;">
      <div style="background-color:#059669;padding:24px;text-align:center;">
        <h1 style="color:#ffffff;margin:0;font-size:20px;">CompliMate</h1>
        <p style="color:#d1fae5;margin:4px 0 0;font-size:12px;">Compliance & Audit Platform</p>
      </div>
      <div style="padding:24px;">
        <p style="color:#374151;font-size:14px;">Hello ${data.recipientName},</p>
        <div style="background-color:#fef3c7;border-left:4px solid #f59e0b;padding:16px;margin:16px 0;border-radius:0 4px 4px 0;">
          <h3 style="color:#92400e;margin:0 0 8px;font-size:16px;">${data.alertTitle}</h3>
          <p style="color:#78350f;margin:0;font-size:14px;">${data.alertMessage}</p>
        </div>
        <p style="color:#6b7280;font-size:14px;">This alert was generated for <strong>${data.orgName}</strong>.</p>
        ${data.actionUrl ? `
        <div style="text-align:center;margin:24px 0;">
          <a href="${data.actionUrl}" style="display:inline-block;background-color:#059669;color:#ffffff;padding:12px 24px;text-decoration:none;border-radius:6px;font-size:14px;font-weight:600;">
            Take Action
          </a>
        </div>
        ` : ''}
      </div>
      <div style="background-color:#f8fafc;padding:16px 24px;border-top:1px solid #e2e8f0;text-align:center;">
        <p style="color:#9ca3af;font-size:12px;margin:0;">This is an automated notification from CompliMate. Do not reply to this email.</p>
      </div>
    </div>
  </div>
</body>
</html>`,
  };
}

export function evidenceExpiryWarningEmail(data: EmailTemplateData & {
  evidenceItems: { title: string; expiresAt: string; controlId?: string }[];
}): { subject: string; html: string } {
  const itemsHtml = data.evidenceItems
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#374151;">${item.title}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#374151;">${item.controlId || 'N/A'}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#dc2626;font-weight:600;">${new Date(item.expiresAt).toLocaleDateString()}</td>
      </tr>`
    )
    .join("");

  return {
    subject: `[CompliMate] ${data.evidenceItems.length} Evidence Item(s) Expiring Soon`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f8fafc;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background-color:#ffffff;border-radius:8px;border:1px solid #e2e8f0;overflow:hidden;">
      <div style="background-color:#059669;padding:24px;text-align:center;">
        <h1 style="color:#ffffff;margin:0;font-size:20px;">CompliMate</h1>
        <p style="color:#d1fae5;margin:4px 0 0;font-size:12px;">Evidence Expiry Warning</p>
      </div>
      <div style="padding:24px;">
        <p style="color:#374151;font-size:14px;">Hello ${data.recipientName},</p>
        <p style="color:#374151;font-size:14px;">The following evidence items for <strong>${data.orgName}</strong> are expiring soon and need to be renewed:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <thead>
            <tr style="background-color:#f1f5f9;">
              <th style="padding:8px 12px;text-align:left;font-size:12px;color:#64748b;text-transform:uppercase;">Evidence</th>
              <th style="padding:8px 12px;text-align:left;font-size:12px;color:#64748b;text-transform:uppercase;">Control</th>
              <th style="padding:8px 12px;text-align:left;font-size:12px;color:#64748b;text-transform:uppercase;">Expires</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        <p style="color:#6b7280;font-size:14px;">Please log in to CompliMate to upload updated evidence before these items expire.</p>
      </div>
      <div style="background-color:#f8fafc;padding:16px 24px;border-top:1px solid #e2e8f0;text-align:center;">
        <p style="color:#9ca3af;font-size:12px;margin:0;">This is an automated notification from CompliMate.</p>
      </div>
    </div>
  </div>
</body>
</html>`,
  };
}

export function auditReminderEmail(data: EmailTemplateData & {
  readinessScore: number;
  pendingItems: number;
  topPriorities: string[];
}): { subject: string; html: string } {
  const prioritiesHtml = data.topPriorities
    .map((p) => `<li style="color:#374151;font-size:14px;margin:4px 0;">${p}</li>`)
    .join("");

  const scoreColor =
    data.readinessScore >= 80
      ? "#059669"
      : data.readinessScore >= 50
        ? "#f59e0b"
        : "#dc2626";

  return {
    subject: `[CompliMate] Audit Readiness Update: ${data.readinessScore}% Ready`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f8fafc;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background-color:#ffffff;border-radius:8px;border:1px solid #e2e8f0;overflow:hidden;">
      <div style="background-color:#059669;padding:24px;text-align:center;">
        <h1 style="color:#ffffff;margin:0;font-size:20px;">CompliMate</h1>
        <p style="color:#d1fae5;margin:4px 0 0;font-size:12px;">Audit Readiness Reminder</p>
      </div>
      <div style="padding:24px;">
        <p style="color:#374151;font-size:14px;">Hello ${data.recipientName},</p>
        <div style="text-align:center;margin:24px 0;">
          <div style="display:inline-block;width:100px;height:100px;border-radius:50%;border:8px solid ${scoreColor};line-height:84px;text-align:center;">
            <span style="font-size:28px;font-weight:700;color:${scoreColor};">${data.readinessScore}%</span>
          </div>
          <p style="color:#6b7280;font-size:14px;margin:8px 0 0;">Audit Readiness Score</p>
        </div>
        <p style="color:#374151;font-size:14px;"><strong>${data.pendingItems}</strong> item(s) remain before full audit readiness.</p>
        ${data.topPriorities.length > 0 ? `
        <h3 style="color:#374151;font-size:16px;margin:16px 0 8px;">Top Priorities:</h3>
        <ul style="padding-left:20px;margin:0;">
          ${prioritiesHtml}
        </ul>
        ` : ''}
      </div>
      <div style="background-color:#f8fafc;padding:16px 24px;border-top:1px solid #e2e8f0;text-align:center;">
        <p style="color:#9ca3af;font-size:12px;margin:0;">This is an automated notification from CompliMate.</p>
      </div>
    </div>
  </div>
</body>
</html>`,
  };
}

export function weeklyDigestEmail(data: EmailTemplateData & {
  complianceScore: number;
  complianceChange: number;
  newControls: number;
  newEvidence: number;
  newPolicies: number;
  newRisks: number;
  resolvedRisks: number;
  recentActivity: { action: string; details: string; date: string }[];
}): { subject: string; html: string } {
  const changeIndicator =
    data.complianceChange > 0
      ? `<span style="color:#059669;">+${data.complianceChange}%</span>`
      : data.complianceChange < 0
        ? `<span style="color:#dc2626;">${data.complianceChange}%</span>`
        : `<span style="color:#6b7280;">No change</span>`;

  const activityHtml = data.recentActivity
    .slice(0, 5)
    .map(
      (a) => `
      <tr>
        <td style="padding:6px 12px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#374151;">${a.action}</td>
        <td style="padding:6px 12px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#6b7280;">${a.details}</td>
        <td style="padding:6px 12px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#9ca3af;">${a.date}</td>
      </tr>`
    )
    .join("");

  return {
    subject: `[CompliMate] Weekly Compliance Digest - ${data.complianceScore}% Compliance`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f8fafc;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background-color:#ffffff;border-radius:8px;border:1px solid #e2e8f0;overflow:hidden;">
      <div style="background-color:#059669;padding:24px;text-align:center;">
        <h1 style="color:#ffffff;margin:0;font-size:20px;">CompliMate</h1>
        <p style="color:#d1fae5;margin:4px 0 0;font-size:12px;">Weekly Compliance Digest</p>
      </div>
      <div style="padding:24px;">
        <p style="color:#374151;font-size:14px;">Hello ${data.recipientName},</p>
        <p style="color:#374151;font-size:14px;">Here is your weekly compliance summary for <strong>${data.orgName}</strong>:</p>

        <div style="display:flex;justify-content:center;margin:20px 0;">
          <div style="text-align:center;">
            <div style="font-size:36px;font-weight:700;color:#059669;">${data.complianceScore}%</div>
            <div style="font-size:13px;color:#6b7280;">Overall Compliance ${changeIndicator}</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:20px 0;">
          <div style="background-color:#f0fdf4;padding:12px;border-radius:6px;text-align:center;">
            <div style="font-size:20px;font-weight:600;color:#059669;">${data.newControls}</div>
            <div style="font-size:12px;color:#6b7280;">New Controls</div>
          </div>
          <div style="background-color:#eff6ff;padding:12px;border-radius:6px;text-align:center;">
            <div style="font-size:20px;font-weight:600;color:#3b82f6;">${data.newEvidence}</div>
            <div style="font-size:12px;color:#6b7280;">New Evidence</div>
          </div>
          <div style="background-color:#faf5ff;padding:12px;border-radius:6px;text-align:center;">
            <div style="font-size:20px;font-weight:600;color:#8b5cf6;">${data.newPolicies}</div>
            <div style="font-size:12px;color:#6b7280;">New Policies</div>
          </div>
          <div style="background-color:#fef3c7;padding:12px;border-radius:6px;text-align:center;">
            <div style="font-size:20px;font-weight:600;color:#d97706;">${data.newRisks} / ${data.resolvedRisks}</div>
            <div style="font-size:12px;color:#6b7280;">New / Resolved Risks</div>
          </div>
        </div>

        ${data.recentActivity.length > 0 ? `
        <h3 style="color:#374151;font-size:16px;margin:20px 0 8px;">Recent Activity</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tbody>
            ${activityHtml}
          </tbody>
        </table>
        ` : ''}
      </div>
      <div style="background-color:#f8fafc;padding:16px 24px;border-top:1px solid #e2e8f0;text-align:center;">
        <p style="color:#9ca3af;font-size:12px;margin:0;">This is an automated weekly digest from CompliMate.</p>
      </div>
    </div>
  </div>
</body>
</html>`,
  };
}
