export function generatePolicy(
  type: string,
  orgName: string,
  framework?: string
): string {
  const date = new Date().toISOString().split("T")[0];
  const templates: Record<string, string> = {
    "information-security": `# Information Security Policy

**Organization:** ${orgName}
**Version:** 1.0
**Effective Date:** ${date}
**Framework:** ${framework || "General"}

## 1. Purpose

This Information Security Policy establishes the security requirements and responsibilities for protecting ${orgName}'s information assets, systems, and data. This policy supports compliance with ${framework || "applicable regulatory frameworks"}.

## 2. Scope

This policy applies to all employees, contractors, consultants, temporary workers, and other personnel who access ${orgName}'s information systems, data, or facilities.

## 3. Information Classification

All information assets shall be classified according to the following levels:
- **Confidential**: Highly sensitive information whose unauthorized disclosure would cause significant harm
- **Internal**: Information intended for internal use only
- **Public**: Information approved for public disclosure

## 4. Access Control

- Access to information systems shall be granted based on the principle of least privilege
- All users must be uniquely identified and authenticated before accessing systems
- Multi-factor authentication (MFA) is required for all privileged accounts and remote access
- Access rights shall be reviewed quarterly and revoked upon role change or termination

## 5. Data Protection

- Sensitive data must be encrypted at rest and in transit using industry-standard algorithms (AES-256, TLS 1.2+)
- Data backups shall be performed regularly and tested for recoverability
- Personal data shall be handled in compliance with applicable privacy regulations

## 6. Incident Response

- All security incidents must be reported immediately to the security team
- The incident response plan shall be activated for confirmed security events
- Post-incident reviews shall be conducted and lessons learned documented

## 7. Acceptable Use

- Company systems shall be used for authorized business purposes only
- Installation of unauthorized software is prohibited
- Users must not share credentials or allow unauthorized access to systems

## 8. Enforcement

Violations of this policy may result in disciplinary action, up to and including termination of employment and/or legal action.

## 9. Review

This policy shall be reviewed and updated at least annually or when significant changes occur.

---
*Approved by: [Pending Approval]*
*Last Review Date: ${date}*
`,

    "access-control": `# Access Control Policy

**Organization:** ${orgName}
**Version:** 1.0
**Effective Date:** ${date}
**Framework:** ${framework || "General"}

## 1. Purpose

This policy defines the requirements for controlling access to ${orgName}'s information systems, applications, and data to prevent unauthorized access and protect sensitive information.

## 2. Scope

This policy covers all information systems, applications, databases, network devices, and physical facilities owned or managed by ${orgName}.

## 3. User Access Management

### 3.1 Account Provisioning
- User accounts shall be created only upon formal authorization from management
- Each user shall have a unique identifier (username/email)
- Shared or generic accounts are prohibited except where technically necessary and documented

### 3.2 Privilege Management
- Administrative and privileged access shall be restricted to authorized personnel
- Privileged accounts shall be separate from standard user accounts
- All privileged actions shall be logged and monitored

### 3.3 Access Reviews
- Access rights shall be reviewed quarterly by system owners
- Unnecessary access rights shall be immediately revoked
- Access review findings shall be documented and retained

## 4. Authentication Requirements

- Minimum password length: 12 characters
- Passwords must include uppercase, lowercase, numbers, and special characters
- Multi-factor authentication (MFA) is mandatory for:
  - Remote access (VPN, cloud services)
  - Administrative/privileged access
  - Access to sensitive data systems
- Session timeouts: 15 minutes of inactivity for sensitive systems

## 5. Network Access Control

- Network segmentation shall be implemented to isolate sensitive systems
- Firewalls shall be configured to deny all traffic by default
- Remote access requires VPN with MFA
- Wireless networks shall use WPA3 encryption

## 6. Physical Access

- Physical access to data centers and server rooms is restricted to authorized personnel
- Access logs shall be maintained and reviewed monthly
- Visitor access requires escort and sign-in/sign-out procedures

## 7. Monitoring and Logging

- All authentication events (success and failure) shall be logged
- Access logs shall be retained for a minimum of 12 months
- Automated alerts shall be configured for suspicious access patterns

## 8. Enforcement

Violations may result in immediate access revocation and disciplinary action.

---
*Approved by: [Pending Approval]*
*Last Review Date: ${date}*
`,

    "data-protection": `# Data Protection Policy

**Organization:** ${orgName}
**Version:** 1.0
**Effective Date:** ${date}
**Framework:** ${framework || "General"}

## 1. Purpose

This Data Protection Policy establishes ${orgName}'s commitment to protecting personal data and sensitive information in compliance with applicable data protection regulations including GDPR, CCPA, and other relevant frameworks.

## 2. Scope

This policy applies to all personal data and sensitive information collected, processed, stored, or transmitted by ${orgName}, whether in electronic or physical form.

## 3. Data Protection Principles

${orgName} adheres to the following data protection principles:
- **Lawfulness, Fairness, and Transparency**: Data is processed lawfully, fairly, and transparently
- **Purpose Limitation**: Data is collected for specified, explicit, and legitimate purposes
- **Data Minimization**: Only data that is necessary for the purpose is collected
- **Accuracy**: Data is kept accurate and up to date
- **Storage Limitation**: Data is retained only as long as necessary
- **Integrity and Confidentiality**: Data is processed securely

## 4. Data Subject Rights

${orgName} shall facilitate the following rights of data subjects:
- Right of access to personal data
- Right to rectification of inaccurate data
- Right to erasure ("right to be forgotten")
- Right to restrict processing
- Right to data portability
- Right to object to processing

Requests shall be fulfilled within 30 days of receipt.

## 5. Data Processing

- A Record of Processing Activities (ROPA) shall be maintained
- Data Protection Impact Assessments (DPIAs) shall be conducted for high-risk processing
- Processor agreements shall be in place with all third-party data processors

## 6. Data Breach Management

- Data breaches shall be reported to the supervisory authority within 72 hours
- Affected data subjects shall be notified without undue delay when the breach poses high risk
- A breach register shall be maintained with details of all incidents

## 7. International Data Transfers

- Cross-border data transfers shall comply with applicable legal mechanisms
- Standard Contractual Clauses (SCCs) or equivalent safeguards shall be in place

## 8. Training and Awareness

- All employees shall receive data protection training upon hire and annually thereafter
- Specialized training shall be provided to those handling sensitive data

---
*Approved by: [Pending Approval]*
*Last Review Date: ${date}*
`,

    "incident-response": `# Incident Response Policy

**Organization:** ${orgName}
**Version:** 1.0
**Effective Date:** ${date}
**Framework:** ${framework || "General"}

## 1. Purpose

This policy establishes a formal incident response capability for ${orgName} to detect, respond to, and recover from security incidents in a timely and effective manner.

## 2. Scope

This policy covers all information security incidents affecting ${orgName}'s systems, data, and operations, regardless of their origin.

## 3. Incident Classification

### Severity Levels
- **Critical (P1)**: Active data breach, ransomware, system compromise affecting production
- **High (P2)**: Attempted breach, vulnerability exploitation, significant service degradation
- **Medium (P3)**: Suspicious activity, policy violation, minor service impact
- **Low (P4)**: Information requests, minor anomalies, false positives

## 4. Incident Response Phases

### 4.1 Preparation
- Maintain and test incident response plans annually
- Ensure response team has necessary tools and access
- Conduct tabletop exercises quarterly

### 4.2 Detection and Analysis
- Monitor security alerts from SIEM, IDS/IPS, and other security tools
- Validate and triage security events
- Determine scope, impact, and severity of confirmed incidents

### 4.3 Containment
- Implement immediate containment measures to prevent further damage
- Preserve evidence for forensic analysis
- Activate communication protocols based on severity

### 4.4 Eradication and Recovery
- Remove root cause of the incident
- Restore affected systems from known-good backups
- Verify system integrity before returning to production

### 4.5 Post-Incident Review
- Conduct lessons-learned review within 5 business days
- Document findings, timeline, and remediation steps
- Update procedures and controls based on findings

## 5. Roles and Responsibilities

- **Incident Commander**: Leads response, makes decisions, coordinates resources
- **Security Analyst**: Investigates, contains, and remediates incidents
- **Communications Lead**: Manages internal and external communications
- **Legal Counsel**: Advises on regulatory and legal obligations

## 6. Notification Requirements

- Internal stakeholders: Within 1 hour of confirmed incident (P1/P2)
- Regulatory authorities: Within 72 hours per GDPR requirements
- Affected individuals: Without undue delay when high risk exists
- Law enforcement: As required by applicable law

## 7. Evidence Handling

- Chain of custody must be maintained for all digital evidence
- Evidence shall be collected using forensically sound methods
- All evidence handling actions shall be documented

---
*Approved by: [Pending Approval]*
*Last Review Date: ${date}*
`,

    "business-continuity": `# Business Continuity Policy

**Organization:** ${orgName}
**Version:** 1.0
**Effective Date:** ${date}
**Framework:** ${framework || "General"}

## 1. Purpose

This policy establishes ${orgName}'s approach to business continuity management to ensure critical business functions can continue during and after a disaster or disruption.

## 2. Scope

This policy covers all critical business processes, systems, and personnel of ${orgName}.

## 3. Business Impact Analysis

- Critical business functions shall be identified and prioritized
- Recovery Time Objectives (RTOs) and Recovery Point Objectives (RPOs) shall be defined
- Dependencies between functions, systems, and third parties shall be documented

## 4. Continuity Strategies

- Redundant infrastructure shall be maintained for critical systems
- Data backup and recovery procedures shall be documented and tested
- Alternative work arrangements shall be planned for personnel

## 5. Plan Maintenance

- Business continuity plans shall be reviewed and updated at least annually
- Plans shall be tested through tabletop exercises and simulations
- Test results shall be documented and used to improve plans

## 6. Communication

- Emergency communication procedures shall be established
- Contact lists shall be maintained and updated quarterly
- Stakeholder notification procedures shall be documented

---
*Approved by: [Pending Approval]*
*Last Review Date: ${date}*
`,

    "vendor-management": `# Vendor Management Policy

**Organization:** ${orgName}
**Version:** 1.0
**Effective Date:** ${date}
**Framework:** ${framework || "General"}

## 1. Purpose

This policy establishes requirements for assessing, managing, and monitoring third-party vendors and service providers who access ${orgName}'s data or systems.

## 2. Scope

This policy applies to all third-party vendors, contractors, and service providers who process, store, or have access to ${orgName}'s information assets.

## 3. Vendor Assessment

- All new vendors shall undergo a security assessment before onboarding
- Vendor risk shall be classified based on data access level and criticality
- High-risk vendors shall provide SOC 2 reports or equivalent certifications

## 4. Contractual Requirements

- Data Processing Agreements (DPAs) shall be in place for all vendors handling personal data
- Contracts shall include security requirements, incident notification, and audit rights
- Non-disclosure agreements shall be executed before sharing sensitive information

## 5. Ongoing Monitoring

- Vendor performance and compliance shall be reviewed annually
- Security certifications and insurance shall be verified annually
- Vendor access shall be reviewed and right-sized quarterly

## 6. Vendor Offboarding

- Access shall be revoked immediately upon contract termination
- Data return or destruction shall be verified
- Final compliance assessment shall be conducted

---
*Approved by: [Pending Approval]*
*Last Review Date: ${date}*
`,
  };

  const template = templates[type] || templates["information-security"];
  return template;
}

export const POLICY_TYPES = [
  {
    id: "information-security",
    title: "Information Security Policy",
    description: "Comprehensive policy covering information security practices",
  },
  {
    id: "access-control",
    title: "Access Control Policy",
    description: "Controls for managing user access and authentication",
  },
  {
    id: "data-protection",
    title: "Data Protection Policy",
    description: "Data privacy and protection requirements",
  },
  {
    id: "incident-response",
    title: "Incident Response Policy",
    description: "Procedures for detecting and responding to security incidents",
  },
  {
    id: "business-continuity",
    title: "Business Continuity Policy",
    description: "Plans for maintaining operations during disruptions",
  },
  {
    id: "vendor-management",
    title: "Vendor Management Policy",
    description: "Requirements for managing third-party vendor risks",
  },
];

// ─── Phase C: Advanced AI Compliance Functions ───────────────────────────────

export interface GapAnalysisResult {
  controlId: string;
  controlTitle: string;
  framework: string;
  status: string;
  gapSeverity: "critical" | "high" | "medium" | "low";
  finding: string;
  recommendation: string;
  priority: number;
  estimatedEffort: string;
}

export function analyzeGapAssessment(
  controls: {
    id: string;
    controlId: string;
    title: string;
    description: string;
    framework: string;
    status: string;
    category: string;
    evidence?: { id: string }[];
  }[],
  framework: string
): GapAnalysisResult[] {
  const frameworkControls = controls.filter((c) => c.framework === framework);
  const results: GapAnalysisResult[] = [];

  const severityMap: Record<string, "critical" | "high" | "medium" | "low"> = {
    non_compliant: "critical",
    not_started: "high",
    in_progress: "medium",
    compliant: "low",
  };

  const effortMap: Record<string, string> = {
    critical: "2-4 weeks",
    high: "1-2 weeks",
    medium: "3-5 days",
    low: "Maintenance only",
  };

  const findingTemplates: Record<string, string[]> = {
    non_compliant: [
      "Control implementation does not meet framework requirements. Significant remediation needed.",
      "Current implementation has material deficiencies that must be addressed before audit.",
      "Control is failing to meet the required standards. Immediate action required.",
    ],
    not_started: [
      "Control has not been addressed. Implementation should begin immediately based on priority.",
      "No evidence of control implementation found. This represents a significant compliance gap.",
      "Control remains unimplemented. Resources should be allocated for implementation.",
    ],
    in_progress: [
      "Control implementation is underway but not yet complete. Continue monitoring progress.",
      "Partial implementation detected. Additional effort needed to achieve full compliance.",
      "Control is being addressed but requires additional evidence and documentation.",
    ],
    compliant: [
      "Control meets framework requirements. Continue periodic review and evidence refresh.",
      "Control is fully implemented and documented. Maintain current practices.",
      "No gap identified. Ensure evidence remains current for upcoming audit.",
    ],
  };

  const recommendationTemplates: Record<string, string[]> = {
    non_compliant: [
      "Assign a dedicated owner and establish a remediation plan with specific milestones within 2 weeks.",
      "Conduct an immediate assessment of current state, document gaps, and create a corrective action plan.",
      "Engage stakeholders to review requirements and allocate resources for remediation.",
    ],
    not_started: [
      "Begin with a requirements review and draft an implementation plan. Assign ownership immediately.",
      "Map control requirements to existing processes and identify quick wins for initial compliance.",
      "Schedule a kickoff meeting with relevant teams to begin implementation planning.",
    ],
    in_progress: [
      "Review current progress, identify blockers, and ensure evidence collection is ongoing.",
      "Document completed implementation steps and create a checklist for remaining items.",
      "Accelerate evidence collection and ensure all stakeholders are aware of deadlines.",
    ],
    compliant: [
      "Schedule periodic reviews to maintain compliance. Refresh evidence before expiration.",
      "Document any changes to the control environment and update evidence accordingly.",
      "Continue monitoring for regulatory changes that may affect control requirements.",
    ],
  };

  frameworkControls.forEach((control, index) => {
    const severity = severityMap[control.status] || "high";
    const findings = findingTemplates[control.status] || findingTemplates.not_started;
    const recommendations = recommendationTemplates[control.status] || recommendationTemplates.not_started;

    const hasEvidence = control.evidence && control.evidence.length > 0;
    let finding = findings[index % findings.length];
    let recommendation = recommendations[index % recommendations.length];

    if (!hasEvidence && control.status !== "not_started") {
      finding += " No supporting evidence has been uploaded for this control.";
      recommendation += " Upload relevant evidence artifacts to support compliance claims.";
    }

    const priorityWeights: Record<string, number> = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1,
    };

    // Higher category keywords boost priority
    const categoryBoost =
      control.category.toLowerCase().includes("access") ||
      control.category.toLowerCase().includes("security") ||
      control.category.toLowerCase().includes("breach")
        ? 1
        : 0;

    results.push({
      controlId: control.controlId,
      controlTitle: control.title,
      framework: control.framework,
      status: control.status,
      gapSeverity: severity,
      finding,
      recommendation,
      priority: priorityWeights[severity] + categoryBoost,
      estimatedEffort: effortMap[severity],
    });
  });

  // Sort by priority descending
  results.sort((a, b) => b.priority - a.priority);
  return results;
}

export interface EvidenceSuggestion {
  type: string;
  title: string;
  description: string;
  source: string;
  frequency: string;
}

export function suggestEvidenceForControl(control: {
  controlId: string;
  title: string;
  description: string;
  category: string;
  framework: string;
}): EvidenceSuggestion[] {
  const suggestions: EvidenceSuggestion[] = [];
  const desc = (control.description + " " + control.title + " " + control.category).toLowerCase();

  if (desc.includes("access") || desc.includes("authentication") || desc.includes("privilege")) {
    suggestions.push(
      {
        type: "screenshot",
        title: "Access Control Configuration Screenshot",
        description: "Screenshot showing access control settings, MFA configuration, and role-based access setup.",
        source: "manual",
        frequency: "Quarterly",
      },
      {
        type: "report",
        title: "User Access Review Report",
        description: "Quarterly review of user access rights showing appropriate access levels and removal of unnecessary permissions.",
        source: "manual",
        frequency: "Quarterly",
      },
      {
        type: "log",
        title: "Authentication Logs",
        description: "System logs showing authentication events including successful logins, failed attempts, and MFA usage.",
        source: "automated",
        frequency: "Monthly",
      }
    );
  }

  if (desc.includes("policy") || desc.includes("procedure") || desc.includes("document")) {
    suggestions.push(
      {
        type: "document",
        title: "Approved Policy Document",
        description: "Current version of the relevant policy with approval signatures and effective date.",
        source: "manual",
        frequency: "Annually",
      },
      {
        type: "screenshot",
        title: "Policy Distribution Confirmation",
        description: "Evidence that the policy has been communicated to all relevant personnel (email, training platform, etc.).",
        source: "manual",
        frequency: "Annually",
      }
    );
  }

  if (desc.includes("monitor") || desc.includes("log") || desc.includes("detect") || desc.includes("alert")) {
    suggestions.push(
      {
        type: "report",
        title: "Monitoring Dashboard Screenshot",
        description: "Screenshot of active monitoring dashboards showing alert configurations and recent events.",
        source: "automated",
        frequency: "Monthly",
      },
      {
        type: "log",
        title: "Security Event Logs",
        description: "Exported security event logs from SIEM or monitoring tools showing detection capabilities.",
        source: "automated",
        frequency: "Monthly",
      }
    );
  }

  if (desc.includes("risk") || desc.includes("assess") || desc.includes("impact")) {
    suggestions.push(
      {
        type: "document",
        title: "Risk Assessment Report",
        description: "Completed risk assessment documenting identified risks, their severity, and mitigation plans.",
        source: "manual",
        frequency: "Annually",
      },
      {
        type: "report",
        title: "Risk Register Export",
        description: "Current risk register export showing all identified risks and their treatment status.",
        source: "manual",
        frequency: "Quarterly",
      }
    );
  }

  if (desc.includes("encrypt") || desc.includes("crypto") || desc.includes("data protection")) {
    suggestions.push(
      {
        type: "screenshot",
        title: "Encryption Configuration Evidence",
        description: "Screenshots showing encryption at rest and in transit configurations (TLS settings, disk encryption, etc.).",
        source: "manual",
        frequency: "Annually",
      },
      {
        type: "report",
        title: "Certificate Inventory",
        description: "List of all TLS/SSL certificates with expiration dates and key management procedures.",
        source: "automated",
        frequency: "Quarterly",
      }
    );
  }

  if (desc.includes("incident") || desc.includes("breach") || desc.includes("response")) {
    suggestions.push(
      {
        type: "document",
        title: "Incident Response Plan",
        description: "Current incident response plan with roles, responsibilities, and escalation procedures.",
        source: "manual",
        frequency: "Annually",
      },
      {
        type: "report",
        title: "Incident Response Test Results",
        description: "Results from the most recent incident response drill or tabletop exercise.",
        source: "manual",
        frequency: "Annually",
      }
    );
  }

  if (desc.includes("train") || desc.includes("awareness") || desc.includes("education")) {
    suggestions.push(
      {
        type: "report",
        title: "Training Completion Records",
        description: "Report showing security awareness training completion rates for all personnel.",
        source: "manual",
        frequency: "Annually",
      },
      {
        type: "screenshot",
        title: "Training Platform Screenshot",
        description: "Screenshot from training platform showing course assignments and completion status.",
        source: "manual",
        frequency: "Annually",
      }
    );
  }

  if (desc.includes("vendor") || desc.includes("third-party") || desc.includes("supplier") || desc.includes("partner")) {
    suggestions.push(
      {
        type: "document",
        title: "Vendor Assessment Questionnaire",
        description: "Completed security assessment questionnaire from the vendor.",
        source: "manual",
        frequency: "Annually",
      },
      {
        type: "document",
        title: "Vendor SOC Report or Certification",
        description: "Most recent SOC 2 report, ISO 27001 certificate, or equivalent from the vendor.",
        source: "manual",
        frequency: "Annually",
      }
    );
  }

  if (desc.includes("change") || desc.includes("configuration") || desc.includes("deploy")) {
    suggestions.push(
      {
        type: "screenshot",
        title: "Change Management Process Evidence",
        description: "Screenshots of change management tool showing approval workflows and change records.",
        source: "automated",
        frequency: "Monthly",
      },
      {
        type: "log",
        title: "Change Logs",
        description: "Logs of recent changes showing proper authorization, testing, and approval before deployment.",
        source: "automated",
        frequency: "Monthly",
      }
    );
  }

  // Always include a general suggestion if nothing specific matched
  if (suggestions.length === 0) {
    suggestions.push(
      {
        type: "document",
        title: "Control Implementation Documentation",
        description: `Documentation describing how "${control.title}" is implemented and maintained within the organization.`,
        source: "manual",
        frequency: "Annually",
      },
      {
        type: "screenshot",
        title: "Control Implementation Evidence",
        description: `Screenshot or artifact demonstrating that "${control.title}" is actively enforced.`,
        source: "manual",
        frequency: "Quarterly",
      },
      {
        type: "report",
        title: "Control Effectiveness Report",
        description: `Report or review confirming the ongoing effectiveness of "${control.title}".`,
        source: "manual",
        frequency: "Annually",
      }
    );
  }

  return suggestions;
}

export interface AutoRiskAssessment {
  likelihood: string;
  impact: string;
  riskScore: number;
  riskLevel: string;
  rationale: string;
  suggestedMitigation: string;
}

export function assessRiskAutomatically(riskDescription: string): AutoRiskAssessment {
  const desc = riskDescription.toLowerCase();

  // Keyword-based scoring
  let likelihoodScore = 2; // default medium
  let impactScore = 2; // default medium

  // Likelihood boosters
  const highLikelihoodKeywords = [
    "frequent", "common", "likely", "recurring", "known vulnerability",
    "unpatched", "no controls", "public-facing", "internet-exposed",
    "phishing", "social engineering", "insider",
  ];
  const lowLikelihoodKeywords = [
    "unlikely", "rare", "isolated", "theoretical", "air-gapped",
    "internal only", "limited exposure",
  ];

  highLikelihoodKeywords.forEach((kw) => {
    if (desc.includes(kw)) likelihoodScore = Math.min(4, likelihoodScore + 1);
  });
  lowLikelihoodKeywords.forEach((kw) => {
    if (desc.includes(kw)) likelihoodScore = Math.max(1, likelihoodScore - 1);
  });

  // Impact boosters
  const highImpactKeywords = [
    "data breach", "financial loss", "regulatory", "legal", "reputation",
    "customer data", "pii", "phi", "critical system", "production",
    "ransomware", "encryption", "business continuity", "downtime",
    "all users", "company-wide", "sensitive",
  ];
  const lowImpactKeywords = [
    "minor", "cosmetic", "low value", "non-critical", "test environment",
    "internal only", "limited scope", "single user",
  ];

  highImpactKeywords.forEach((kw) => {
    if (desc.includes(kw)) impactScore = Math.min(4, impactScore + 1);
  });
  lowImpactKeywords.forEach((kw) => {
    if (desc.includes(kw)) impactScore = Math.max(1, impactScore - 1);
  });

  const scoreToLevel = (score: number): string => {
    if (score >= 4) return "critical";
    if (score >= 3) return "high";
    if (score >= 2) return "medium";
    return "low";
  };

  const likelihood = scoreToLevel(likelihoodScore);
  const impact = scoreToLevel(impactScore);
  const riskScore = likelihoodScore * impactScore;

  let riskLevel = "low";
  if (riskScore >= 12) riskLevel = "critical";
  else if (riskScore >= 6) riskLevel = "high";
  else if (riskScore >= 3) riskLevel = "medium";

  // Generate rationale
  const rationales: Record<string, string> = {
    critical:
      "This risk poses a severe threat based on the described scenario. The combination of high likelihood and significant potential impact requires immediate attention and executive oversight.",
    high:
      "This risk represents a significant concern. The potential for occurrence and/or impact is substantial enough to warrant prioritized mitigation efforts and regular monitoring.",
    medium:
      "This risk is at a moderate level. While not immediately critical, it should be addressed through planned mitigation activities and periodic review.",
    low:
      "This risk is relatively low based on the current assessment. Standard controls and periodic monitoring should be sufficient to manage this risk.",
  };

  // Generate mitigation suggestions based on keywords
  const mitigations: string[] = [];
  if (desc.includes("access") || desc.includes("authentication")) {
    mitigations.push("Implement multi-factor authentication and enforce least-privilege access controls.");
  }
  if (desc.includes("data") || desc.includes("breach") || desc.includes("pii")) {
    mitigations.push("Encrypt sensitive data at rest and in transit. Implement data loss prevention (DLP) controls.");
  }
  if (desc.includes("phishing") || desc.includes("social")) {
    mitigations.push("Conduct regular security awareness training and implement email filtering controls.");
  }
  if (desc.includes("patch") || desc.includes("vulnerability") || desc.includes("unpatched")) {
    mitigations.push("Establish a vulnerability management program with defined patching SLAs.");
  }
  if (desc.includes("vendor") || desc.includes("third-party") || desc.includes("supply chain")) {
    mitigations.push("Implement vendor risk assessment processes and contractual security requirements.");
  }
  if (desc.includes("backup") || desc.includes("recovery") || desc.includes("continuity") || desc.includes("downtime")) {
    mitigations.push("Implement regular backup procedures and test disaster recovery plans annually.");
  }
  if (mitigations.length === 0) {
    mitigations.push(
      "Implement appropriate technical and administrative controls to reduce the likelihood and impact of this risk. Document the mitigation strategy and assign ownership."
    );
  }

  return {
    likelihood,
    impact,
    riskScore,
    riskLevel,
    rationale: rationales[riskLevel],
    suggestedMitigation: mitigations.join(" "),
  };
}

export function generateAuditResponse(
  question: string,
  controls: {
    controlId: string;
    title: string;
    status: string;
    framework: string;
    description: string;
  }[],
  evidence: {
    title: string;
    type: string;
    status: string;
    collectedAt: string;
  }[]
): string {
  const q = question.toLowerCase();
  const compliantControls = controls.filter((c) => c.status === "compliant");
  const totalControls = controls.length;
  const complianceRate = totalControls > 0 ? Math.round((compliantControls.length / totalControls) * 100) : 0;
  const currentEvidence = evidence.filter((e) => e.status === "current");
  const date = new Date().toISOString().split("T")[0];

  let response = `**Audit Response - Generated ${date}**\n\n`;

  if (q.includes("access control") || q.includes("access management") || q.includes("authentication")) {
    const accessControls = controls.filter(
      (c) => c.title.toLowerCase().includes("access") || c.description.toLowerCase().includes("access")
    );
    response += `## Access Control Posture\n\n`;
    response += `Our organization maintains ${accessControls.length} access-related controls. `;
    response += `Of these, ${accessControls.filter((c) => c.status === "compliant").length} are fully compliant.\n\n`;
    response += `**Key Measures:**\n`;
    response += `- Multi-factor authentication is enforced for all privileged and remote access\n`;
    response += `- Access reviews are conducted quarterly\n`;
    response += `- Role-based access control (RBAC) is implemented across all critical systems\n`;
    response += `- User provisioning and deprovisioning follow documented procedures\n\n`;
    response += `**Supporting Evidence:** ${currentEvidence.filter((e) => e.title.toLowerCase().includes("access")).length} current evidence items related to access controls are available for review.\n`;
  } else if (q.includes("data protection") || q.includes("encryption") || q.includes("privacy")) {
    response += `## Data Protection Summary\n\n`;
    response += `Our data protection program includes comprehensive controls for data classification, encryption, and privacy compliance.\n\n`;
    response += `**Key Measures:**\n`;
    response += `- Data encrypted at rest using AES-256 and in transit using TLS 1.2+\n`;
    response += `- Data classification scheme implemented (Confidential, Internal, Public)\n`;
    response += `- Data retention and disposal policies are documented and enforced\n`;
    response += `- Privacy impact assessments conducted for new processing activities\n\n`;
    response += `**Overall Compliance:** ${complianceRate}% of all controls are currently compliant.\n`;
  } else if (q.includes("incident") || q.includes("breach") || q.includes("response")) {
    response += `## Incident Response Capability\n\n`;
    response += `Our incident response program is designed to detect, respond to, and recover from security incidents effectively.\n\n`;
    response += `**Key Measures:**\n`;
    response += `- Incident response plan documented and tested annually\n`;
    response += `- 24/7 monitoring and alerting capabilities in place\n`;
    response += `- Incident severity classification and escalation procedures defined\n`;
    response += `- Post-incident review process with lessons learned documentation\n`;
    response += `- Breach notification procedures aligned with regulatory requirements (72-hour GDPR, applicable state laws)\n\n`;
    response += `**Evidence:** ${currentEvidence.length} current evidence items support our incident response capabilities.\n`;
  } else if (q.includes("risk") || q.includes("threat")) {
    response += `## Risk Management Program\n\n`;
    response += `Our risk management program follows a structured approach to identifying, assessing, and mitigating information security risks.\n\n`;
    response += `**Key Measures:**\n`;
    response += `- Risk assessments conducted annually and upon significant changes\n`;
    response += `- Risk register maintained with assigned owners and mitigation plans\n`;
    response += `- Risk appetite defined and approved by leadership\n`;
    response += `- Continuous monitoring for emerging threats and vulnerabilities\n\n`;
    response += `**Compliance Status:** ${complianceRate}% overall compliance across ${totalControls} controls.\n`;
  } else if (q.includes("vendor") || q.includes("third-party") || q.includes("supply chain")) {
    response += `## Vendor Management Program\n\n`;
    response += `Our vendor management program ensures third-party risks are properly assessed and managed.\n\n`;
    response += `**Key Measures:**\n`;
    response += `- All vendors undergo security assessment prior to onboarding\n`;
    response += `- Vendors classified by risk tier based on data access and criticality\n`;
    response += `- Contractual security requirements including DPAs and NDAs\n`;
    response += `- Annual vendor reassessment and compliance verification\n`;
    response += `- Vendor offboarding procedures with access revocation and data handling\n\n`;
    response += `**Evidence:** Vendor assessments, contracts, and review records are available.\n`;
  } else if (q.includes("compliance") || q.includes("overall") || q.includes("status") || q.includes("summary")) {
    response += `## Overall Compliance Summary\n\n`;
    response += `**Compliance Rate:** ${complianceRate}%\n`;
    response += `**Total Controls:** ${totalControls}\n`;
    response += `**Compliant Controls:** ${compliantControls.length}\n`;
    response += `**Evidence Items:** ${currentEvidence.length} current items\n\n`;
    response += `Our compliance program covers the following frameworks:\n`;
    const frameworks = [...new Set(controls.map((c) => c.framework))];
    frameworks.forEach((fw) => {
      const fwControls = controls.filter((c) => c.framework === fw);
      const fwCompliant = fwControls.filter((c) => c.status === "compliant").length;
      response += `- **${fw.toUpperCase()}**: ${fwCompliant}/${fwControls.length} controls compliant (${fwControls.length > 0 ? Math.round((fwCompliant / fwControls.length) * 100) : 0}%)\n`;
    });
    response += `\nAll controls are actively monitored and evidence is collected on an ongoing basis.\n`;
  } else {
    // Generic response
    response += `## Response to: "${question}"\n\n`;
    response += `Our organization maintains a comprehensive compliance program with ${totalControls} controls across `;
    const frameworks = [...new Set(controls.map((c) => c.framework))];
    response += `${frameworks.length} framework(s) (${frameworks.join(", ")}).\n\n`;
    response += `**Current Status:**\n`;
    response += `- Overall compliance: ${complianceRate}%\n`;
    response += `- Compliant controls: ${compliantControls.length}/${totalControls}\n`;
    response += `- Current evidence items: ${currentEvidence.length}\n\n`;
    response += `We are committed to maintaining and improving our compliance posture. `;
    response += `Detailed evidence and documentation are available for review upon request.\n`;
  }

  return response;
}
