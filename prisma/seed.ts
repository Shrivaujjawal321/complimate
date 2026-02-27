import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CompliMate database...");

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.evidence.deleteMany();
  await prisma.control.deleteMany();
  await prisma.policy.deleteMany();
  await prisma.risk.deleteMany();
  await prisma.cloudIntegration.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  // Create organization
  const org = await prisma.organization.create({
    data: {
      name: "Acme Corp",
      industry: "technology",
      plan: "starter",
      selectedFrameworks: JSON.stringify(["soc2", "gdpr"]),
    },
  });

  console.log("Created organization:", org.name);

  // Create admin user
  const hashedPassword = await bcrypt.hash("password123", 10);
  const admin = await prisma.user.create({
    data: {
      orgId: org.id,
      email: "admin@acmecorp.com",
      password: hashedPassword,
      name: "Admin User",
      role: "admin",
    },
  });

  console.log("Created user:", admin.email);

  // Seed SOC 2 controls
  const soc2Controls = [
    { controlId: "CC1.1", title: "Board oversight of internal controls", description: "The board of directors demonstrates independence from management and exercises oversight of the development and performance of internal control.", category: "CC1 - Control Environment", status: "compliant" },
    { controlId: "CC1.2", title: "Management establishes structure and authority", description: "Management establishes, with board oversight, structures, reporting lines, and appropriate authorities and responsibilities in the pursuit of objectives.", category: "CC1 - Control Environment", status: "compliant" },
    { controlId: "CC1.3", title: "Commitment to competence", description: "The entity demonstrates a commitment to attract, develop, and retain competent individuals in alignment with objectives.", category: "CC1 - Control Environment", status: "in_progress" },
    { controlId: "CC1.4", title: "Accountability for internal control", description: "The entity holds individuals accountable for their internal control responsibilities in the pursuit of objectives.", category: "CC1 - Control Environment", status: "not_started" },
    { controlId: "CC2.1", title: "Quality information for internal control", description: "The entity obtains or generates and uses relevant, quality information to support the functioning of internal control.", category: "CC2 - Communication & Information", status: "in_progress" },
    { controlId: "CC2.2", title: "Internal communication of objectives", description: "The entity internally communicates information, including objectives and responsibilities for internal control.", category: "CC2 - Communication & Information", status: "compliant" },
    { controlId: "CC3.1", title: "Specify suitable objectives", description: "The entity specifies objectives with sufficient clarity to enable the identification and assessment of risks.", category: "CC3 - Risk Assessment", status: "compliant" },
    { controlId: "CC3.2", title: "Identify and analyze risks", description: "The entity identifies risks to the achievement of its objectives across the entity and analyzes risks.", category: "CC3 - Risk Assessment", status: "in_progress" },
    { controlId: "CC5.1", title: "Select and develop control activities", description: "The entity selects and develops control activities that contribute to the mitigation of risks to acceptable levels.", category: "CC5 - Control Activities", status: "not_started" },
    { controlId: "CC5.2", title: "Technology general controls", description: "The entity also selects and develops general control activities over technology to support objectives.", category: "CC5 - Control Activities", status: "compliant" },
    { controlId: "CC6.1", title: "Logical access security", description: "The entity implements logical access security software, infrastructure, and architectures over protected information assets.", category: "CC6 - Logical & Physical Access", status: "compliant" },
    { controlId: "CC6.2", title: "User registration and authorization", description: "Prior to issuing system credentials and granting system access, the entity registers and authorizes new users.", category: "CC6 - Logical & Physical Access", status: "in_progress" },
    { controlId: "CC6.3", title: "Role-based access and least privilege", description: "The entity authorizes, modifies, or removes access to data, software, functions based on roles and responsibilities.", category: "CC6 - Logical & Physical Access", status: "compliant" },
    { controlId: "CC7.1", title: "Detection and monitoring", description: "The entity uses detection and monitoring procedures to identify changes to configurations that result in new vulnerabilities.", category: "CC7 - System Operations", status: "not_started" },
    { controlId: "CC7.2", title: "Monitor system components for anomalies", description: "The entity monitors system components and the operation of those components for anomalies.", category: "CC7 - System Operations", status: "non_compliant" },
    { controlId: "CC8.1", title: "Change management process", description: "The entity authorizes, designs, develops, configures, documents, tests, approves, and implements changes.", category: "CC8 - Change Management", status: "in_progress" },
  ];

  for (const ctrl of soc2Controls) {
    await prisma.control.create({
      data: {
        orgId: org.id,
        framework: "soc2",
        ...ctrl,
      },
    });
  }

  console.log(`Seeded ${soc2Controls.length} SOC 2 controls`);

  // Seed GDPR controls
  const gdprControls = [
    { controlId: "GDPR-5", title: "Principles of data processing", description: "Personal data shall be processed lawfully, fairly, and in a transparent manner.", category: "Principles", status: "compliant" },
    { controlId: "GDPR-6", title: "Lawfulness of processing", description: "Processing is lawful only if specific conditions apply.", category: "Principles", status: "in_progress" },
    { controlId: "GDPR-7", title: "Conditions for consent", description: "The controller shall be able to demonstrate that the data subject has consented to processing.", category: "Consent", status: "compliant" },
    { controlId: "GDPR-12", title: "Transparent information and communication", description: "The controller shall provide information in a concise, transparent, and easily accessible form.", category: "Data Subject Rights", status: "not_started" },
    { controlId: "GDPR-15", title: "Right of access by the data subject", description: "The data subject shall have the right to obtain confirmation of whether personal data are being processed.", category: "Data Subject Rights", status: "in_progress" },
    { controlId: "GDPR-17", title: "Right to erasure", description: "The data subject shall have the right to obtain erasure of personal data.", category: "Data Subject Rights", status: "not_started" },
    { controlId: "GDPR-25", title: "Data protection by design and default", description: "The controller shall implement appropriate technical and organisational measures.", category: "Data Protection", status: "compliant" },
    { controlId: "GDPR-32", title: "Security of processing", description: "The controller and processor shall implement appropriate technical measures for security.", category: "Security", status: "in_progress" },
    { controlId: "GDPR-33", title: "Notification of breach to authority", description: "The controller shall notify the supervisory authority within 72 hours of a breach.", category: "Breach Notification", status: "non_compliant" },
    { controlId: "GDPR-35", title: "Data Protection Impact Assessment", description: "The controller shall carry out a DPIA for high-risk processing.", category: "Risk Assessment", status: "not_started" },
  ];

  for (const ctrl of gdprControls) {
    await prisma.control.create({
      data: {
        orgId: org.id,
        framework: "gdpr",
        ...ctrl,
      },
    });
  }

  console.log(`Seeded ${gdprControls.length} GDPR controls`);

  // Seed some evidence
  const allControls = await prisma.control.findMany({
    where: { orgId: org.id, status: "compliant" },
  });

  for (const ctrl of allControls.slice(0, 5)) {
    await prisma.evidence.create({
      data: {
        orgId: org.id,
        controlId: ctrl.id,
        type: "document",
        source: "manual",
        title: `${ctrl.controlId} - Implementation Evidence`,
        description: `Evidence documenting the implementation of ${ctrl.title}`,
        status: "current",
      },
    });
  }

  await prisma.evidence.create({
    data: {
      orgId: org.id,
      type: "config",
      source: "github",
      title: "Branch Protection Rules Screenshot",
      description: "GitHub branch protection rules configuration for main branch",
      status: "current",
    },
  });

  await prisma.evidence.create({
    data: {
      orgId: org.id,
      type: "log",
      source: "aws",
      title: "CloudTrail Audit Logs - January 2026",
      description: "AWS CloudTrail logs showing API activity for January 2026",
      status: "current",
    },
  });

  console.log("Seeded evidence items");

  // Seed policies
  await prisma.policy.create({
    data: {
      orgId: org.id,
      title: "Information Security Policy",
      content: "# Information Security Policy\n\nThis policy establishes the security requirements for Acme Corp...",
      version: 2,
      status: "approved",
      aiGenerated: true,
      approvedBy: "Admin User",
      approvedAt: new Date(),
    },
  });

  await prisma.policy.create({
    data: {
      orgId: org.id,
      title: "Access Control Policy",
      content: "# Access Control Policy\n\nThis policy defines access control requirements...",
      version: 1,
      status: "review",
      aiGenerated: true,
    },
  });

  await prisma.policy.create({
    data: {
      orgId: org.id,
      title: "Data Protection Policy",
      content: "# Data Protection Policy\n\nDraft data protection policy...",
      version: 1,
      status: "draft",
      aiGenerated: false,
    },
  });

  console.log("Seeded policies");

  // Seed risks
  await prisma.risk.create({
    data: {
      orgId: org.id,
      title: "Unauthorized data access",
      description: "Risk of unauthorized access to customer data due to insufficient access controls.",
      likelihood: "medium",
      impact: "high",
      status: "mitigating",
      mitigation: "Implementing role-based access controls and MFA for all privileged accounts.",
      owner: "Admin User",
    },
  });

  await prisma.risk.create({
    data: {
      orgId: org.id,
      title: "Data breach via third-party vendor",
      description: "Third-party vendors may expose customer data if their security is compromised.",
      likelihood: "low",
      impact: "critical",
      status: "identified",
      mitigation: "Vendor security assessment program and contractual security requirements.",
      owner: "Admin User",
    },
  });

  await prisma.risk.create({
    data: {
      orgId: org.id,
      title: "Insufficient logging and monitoring",
      description: "Lack of comprehensive logging may delay incident detection and response.",
      likelihood: "high",
      impact: "medium",
      status: "assessing",
      owner: "Admin User",
    },
  });

  await prisma.risk.create({
    data: {
      orgId: org.id,
      title: "Employee security awareness gaps",
      description: "Employees may fall victim to phishing or social engineering attacks.",
      likelihood: "high",
      impact: "medium",
      status: "mitigated",
      mitigation: "Quarterly security awareness training and phishing simulations.",
      owner: "Admin User",
    },
  });

  console.log("Seeded risks");

  // Seed audit logs
  const auditLogs = [
    { action: "created", entity: "organization", details: "Organization Acme Corp created" },
    { action: "updated", entity: "organization", details: "Selected frameworks: SOC 2, GDPR" },
    { action: "created", entity: "policy", details: "Created Information Security Policy (AI)" },
    { action: "updated", entity: "policy", details: "Approved Information Security Policy v2" },
    { action: "created", entity: "policy", details: "Created Access Control Policy (AI)" },
    { action: "uploaded", entity: "evidence", details: "Uploaded Branch Protection Rules Screenshot" },
    { action: "updated", entity: "control", details: "Updated CC1.1 status to compliant" },
    { action: "updated", entity: "control", details: "Updated CC6.1 status to compliant" },
    { action: "created", entity: "risk", details: "Created risk: Unauthorized data access" },
    { action: "created", entity: "risk", details: "Created risk: Data breach via third-party vendor" },
  ];

  for (const log of auditLogs) {
    await prisma.auditLog.create({
      data: {
        orgId: org.id,
        userId: admin.id,
        ...log,
      },
    });
  }

  console.log("Seeded audit logs");
  console.log("\nSeeding complete!");
  console.log("Login with: admin@acmecorp.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
