export interface FrameworkControl {
  controlId: string;
  title: string;
  description: string;
  category: string;
}

export interface FrameworkDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  color: string;
  controls: FrameworkControl[];
}

export const FRAMEWORKS: FrameworkDefinition[] = [
  {
    id: "soc2",
    name: "SOC 2 Type II",
    shortName: "SOC2",
    description:
      "Service Organization Control 2 - Trust Services Criteria for security, availability, processing integrity, confidentiality, and privacy.",
    color: "#3b82f6",
    controls: [
      // CC1 - Control Environment
      {
        controlId: "CC1.1",
        title: "Board oversight of internal controls",
        description:
          "The board of directors demonstrates independence from management and exercises oversight of the development and performance of internal control.",
        category: "CC1 - Control Environment",
      },
      {
        controlId: "CC1.2",
        title: "Management establishes structure and authority",
        description:
          "Management establishes, with board oversight, structures, reporting lines, and appropriate authorities and responsibilities in the pursuit of objectives.",
        category: "CC1 - Control Environment",
      },
      {
        controlId: "CC1.3",
        title: "Commitment to competence",
        description:
          "The entity demonstrates a commitment to attract, develop, and retain competent individuals in alignment with objectives.",
        category: "CC1 - Control Environment",
      },
      {
        controlId: "CC1.4",
        title: "Accountability for internal control",
        description:
          "The entity holds individuals accountable for their internal control responsibilities in the pursuit of objectives.",
        category: "CC1 - Control Environment",
      },
      // CC2 - Communication and Information
      {
        controlId: "CC2.1",
        title: "Quality information for internal control",
        description:
          "The entity obtains or generates and uses relevant, quality information to support the functioning of internal control.",
        category: "CC2 - Communication & Information",
      },
      {
        controlId: "CC2.2",
        title: "Internal communication of objectives",
        description:
          "The entity internally communicates information, including objectives and responsibilities for internal control, necessary to support the functioning of internal control.",
        category: "CC2 - Communication & Information",
      },
      {
        controlId: "CC2.3",
        title: "External communication",
        description:
          "The entity communicates with external parties regarding matters affecting the functioning of internal control.",
        category: "CC2 - Communication & Information",
      },
      // CC3 - Risk Assessment
      {
        controlId: "CC3.1",
        title: "Specify suitable objectives",
        description:
          "The entity specifies objectives with sufficient clarity to enable the identification and assessment of risks relating to objectives.",
        category: "CC3 - Risk Assessment",
      },
      {
        controlId: "CC3.2",
        title: "Identify and analyze risks",
        description:
          "The entity identifies risks to the achievement of its objectives across the entity and analyzes risks as a basis for determining how the risks should be managed.",
        category: "CC3 - Risk Assessment",
      },
      {
        controlId: "CC3.3",
        title: "Consider potential for fraud",
        description:
          "The entity considers the potential for fraud in assessing risks to the achievement of objectives.",
        category: "CC3 - Risk Assessment",
      },
      {
        controlId: "CC3.4",
        title: "Identify and assess changes",
        description:
          "The entity identifies and assesses changes that could significantly impact the system of internal control.",
        category: "CC3 - Risk Assessment",
      },
      // CC4 - Monitoring Activities
      {
        controlId: "CC4.1",
        title: "Ongoing and separate evaluations",
        description:
          "The entity selects, develops, and performs ongoing and/or separate evaluations to ascertain whether the components of internal control are present and functioning.",
        category: "CC4 - Monitoring Activities",
      },
      {
        controlId: "CC4.2",
        title: "Evaluate and communicate deficiencies",
        description:
          "The entity evaluates and communicates internal control deficiencies in a timely manner to those parties responsible for taking corrective action.",
        category: "CC4 - Monitoring Activities",
      },
      // CC5 - Control Activities
      {
        controlId: "CC5.1",
        title: "Select and develop control activities",
        description:
          "The entity selects and develops control activities that contribute to the mitigation of risks to the achievement of objectives to acceptable levels.",
        category: "CC5 - Control Activities",
      },
      {
        controlId: "CC5.2",
        title: "Technology general controls",
        description:
          "The entity also selects and develops general control activities over technology to support the achievement of objectives.",
        category: "CC5 - Control Activities",
      },
      {
        controlId: "CC5.3",
        title: "Deploy through policies and procedures",
        description:
          "The entity deploys control activities through policies that establish what is expected and in procedures that put policies into action.",
        category: "CC5 - Control Activities",
      },
      // CC6 - Logical and Physical Access
      {
        controlId: "CC6.1",
        title: "Logical access security",
        description:
          "The entity implements logical access security software, infrastructure, and architectures over protected information assets.",
        category: "CC6 - Logical & Physical Access",
      },
      {
        controlId: "CC6.2",
        title: "User registration and authorization",
        description:
          "Prior to issuing system credentials and granting system access, the entity registers and authorizes new internal and external users.",
        category: "CC6 - Logical & Physical Access",
      },
      {
        controlId: "CC6.3",
        title: "Role-based access and least privilege",
        description:
          "The entity authorizes, modifies, or removes access to data, software, functions, and other protected information assets based on roles, responsibilities, or the system design and changes.",
        category: "CC6 - Logical & Physical Access",
      },
      {
        controlId: "CC6.4",
        title: "Physical access restrictions",
        description:
          "The entity restricts physical access to facilities and protected information assets to authorized personnel.",
        category: "CC6 - Logical & Physical Access",
      },
      {
        controlId: "CC6.5",
        title: "Disposal of information assets",
        description:
          "The entity discontinues logical and physical protections over physical assets only after the ability to read or recover data and software from those assets has been diminished.",
        category: "CC6 - Logical & Physical Access",
      },
      {
        controlId: "CC6.6",
        title: "Manage transmission security",
        description:
          "The entity implements controls to prevent or detect and act upon the introduction of unauthorized or malicious software.",
        category: "CC6 - Logical & Physical Access",
      },
      // CC7 - System Operations
      {
        controlId: "CC7.1",
        title: "Detection and monitoring",
        description:
          "To meet its objectives, the entity uses detection and monitoring procedures to identify changes to configurations that result in the introduction of new vulnerabilities.",
        category: "CC7 - System Operations",
      },
      {
        controlId: "CC7.2",
        title: "Monitor system components for anomalies",
        description:
          "The entity monitors system components and the operation of those components for anomalies that are indicative of malicious acts, natural disasters, and errors.",
        category: "CC7 - System Operations",
      },
      {
        controlId: "CC7.3",
        title: "Incident response procedures",
        description:
          "The entity evaluates security events to determine whether they could or have resulted in a failure of the entity to meet its objectives (security incidents).",
        category: "CC7 - System Operations",
      },
      {
        controlId: "CC7.4",
        title: "Incident response and recovery",
        description:
          "The entity responds to identified security incidents by executing a defined incident response program to understand, contain, remediate, and communicate security incidents.",
        category: "CC7 - System Operations",
      },
      // CC8 - Change Management
      {
        controlId: "CC8.1",
        title: "Change management process",
        description:
          "The entity authorizes, designs, develops or acquires, configures, documents, tests, approves, and implements changes to infrastructure, data, software, and procedures.",
        category: "CC8 - Change Management",
      },
      // CC9 - Risk Mitigation
      {
        controlId: "CC9.1",
        title: "Risk mitigation activities",
        description:
          "The entity identifies, selects, and develops risk mitigation activities for risks arising from potential business disruptions.",
        category: "CC9 - Risk Mitigation",
      },
      {
        controlId: "CC9.2",
        title: "Vendor and business partner risk",
        description:
          "The entity assesses and manages risks associated with vendors and business partners.",
        category: "CC9 - Risk Mitigation",
      },
    ],
  },
  {
    id: "gdpr",
    name: "General Data Protection Regulation",
    shortName: "GDPR",
    description:
      "EU regulation on data protection and privacy for all individuals within the European Union and the European Economic Area.",
    color: "#10b981",
    controls: [
      {
        controlId: "GDPR-5",
        title: "Principles of data processing",
        description:
          "Personal data shall be processed lawfully, fairly, and in a transparent manner. Data must be collected for specified, explicit, and legitimate purposes.",
        category: "Principles",
      },
      {
        controlId: "GDPR-6",
        title: "Lawfulness of processing",
        description:
          "Processing is lawful only if one of the following applies: consent, contract, legal obligation, vital interests, public task, or legitimate interests.",
        category: "Principles",
      },
      {
        controlId: "GDPR-7",
        title: "Conditions for consent",
        description:
          "The controller shall be able to demonstrate that the data subject has consented to processing. Consent must be freely given, specific, informed, and unambiguous.",
        category: "Consent",
      },
      {
        controlId: "GDPR-12",
        title: "Transparent information and communication",
        description:
          "The controller shall take appropriate measures to provide information relating to processing in a concise, transparent, intelligible, and easily accessible form.",
        category: "Data Subject Rights",
      },
      {
        controlId: "GDPR-13",
        title: "Information to data subjects (direct collection)",
        description:
          "Where personal data are collected from the data subject, the controller shall provide specific information at the time when personal data are obtained.",
        category: "Data Subject Rights",
      },
      {
        controlId: "GDPR-15",
        title: "Right of access by the data subject",
        description:
          "The data subject shall have the right to obtain from the controller confirmation as to whether personal data are being processed.",
        category: "Data Subject Rights",
      },
      {
        controlId: "GDPR-17",
        title: "Right to erasure (Right to be forgotten)",
        description:
          "The data subject shall have the right to obtain from the controller the erasure of personal data without undue delay.",
        category: "Data Subject Rights",
      },
      {
        controlId: "GDPR-20",
        title: "Right to data portability",
        description:
          "The data subject shall have the right to receive personal data in a structured, commonly used and machine-readable format.",
        category: "Data Subject Rights",
      },
      {
        controlId: "GDPR-25",
        title: "Data protection by design and by default",
        description:
          "The controller shall implement appropriate technical and organisational measures for ensuring that only data necessary for each purpose are processed.",
        category: "Data Protection",
      },
      {
        controlId: "GDPR-28",
        title: "Processor agreements",
        description:
          "Processing by a processor shall be governed by a contract that is binding on the processor with regard to the controller.",
        category: "Data Protection",
      },
      {
        controlId: "GDPR-30",
        title: "Records of processing activities",
        description:
          "Each controller shall maintain a record of processing activities under its responsibility.",
        category: "Documentation",
      },
      {
        controlId: "GDPR-32",
        title: "Security of processing",
        description:
          "The controller and the processor shall implement appropriate technical and organisational measures to ensure a level of security appropriate to the risk.",
        category: "Security",
      },
      {
        controlId: "GDPR-33",
        title: "Notification of breach to authority",
        description:
          "In the case of a personal data breach, the controller shall without undue delay notify the supervisory authority within 72 hours.",
        category: "Breach Notification",
      },
      {
        controlId: "GDPR-34",
        title: "Communication of breach to data subject",
        description:
          "When the personal data breach is likely to result in a high risk to rights and freedoms, the controller shall communicate the breach to the data subject.",
        category: "Breach Notification",
      },
      {
        controlId: "GDPR-35",
        title: "Data Protection Impact Assessment",
        description:
          "Where a type of processing is likely to result in a high risk, the controller shall carry out a data protection impact assessment prior to processing.",
        category: "Risk Assessment",
      },
      {
        controlId: "GDPR-37",
        title: "Designation of Data Protection Officer",
        description:
          "The controller and the processor shall designate a data protection officer in certain cases as prescribed by the regulation.",
        category: "Governance",
      },
    ],
  },
  {
    id: "iso27001",
    name: "ISO/IEC 27001:2022",
    shortName: "ISO 27001",
    description:
      "International standard for information security management systems (ISMS). Provides requirements for establishing, implementing, maintaining, and continually improving an ISMS.",
    color: "#8b5cf6",
    controls: [
      {
        controlId: "A.5.1",
        title: "Policies for information security",
        description:
          "A set of policies for information security shall be defined, approved by management, published, and communicated to employees and relevant external parties.",
        category: "A.5 - Organizational Controls",
      },
      {
        controlId: "A.5.2",
        title: "Information security roles and responsibilities",
        description:
          "Information security roles and responsibilities shall be defined and allocated.",
        category: "A.5 - Organizational Controls",
      },
      {
        controlId: "A.5.3",
        title: "Segregation of duties",
        description:
          "Conflicting duties and conflicting areas of responsibility shall be segregated.",
        category: "A.5 - Organizational Controls",
      },
      {
        controlId: "A.5.10",
        title: "Acceptable use of information assets",
        description:
          "Rules for the acceptable use of information and other associated assets shall be identified, documented, and implemented.",
        category: "A.5 - Organizational Controls",
      },
      {
        controlId: "A.5.23",
        title: "Information security for cloud services",
        description:
          "Processes for acquisition, use, management, and exit from cloud services shall be established in accordance with the information security requirements.",
        category: "A.5 - Organizational Controls",
      },
      {
        controlId: "A.6.1",
        title: "Screening",
        description:
          "Background verification checks on all candidates to become personnel shall be carried out prior to joining the organization.",
        category: "A.6 - People Controls",
      },
      {
        controlId: "A.6.2",
        title: "Terms and conditions of employment",
        description:
          "Employment contractual agreements shall state the personnel and the organization's responsibilities for information security.",
        category: "A.6 - People Controls",
      },
      {
        controlId: "A.6.3",
        title: "Information security awareness and training",
        description:
          "Personnel of the organization shall receive appropriate information security awareness education and training.",
        category: "A.6 - People Controls",
      },
      {
        controlId: "A.7.1",
        title: "Physical security perimeters",
        description:
          "Security perimeters shall be defined and used to protect areas that contain information and other associated assets.",
        category: "A.7 - Physical Controls",
      },
      {
        controlId: "A.8.1",
        title: "User endpoint devices",
        description:
          "Information stored on, processed by, or accessible via user endpoint devices shall be protected.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.2",
        title: "Privileged access rights",
        description:
          "The allocation and use of privileged access rights shall be restricted and managed.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.5",
        title: "Secure authentication",
        description:
          "Secure authentication technologies and procedures shall be established and implemented based on information access restrictions and the access control policy.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.7",
        title: "Protection against malware",
        description:
          "Protection against malware shall be implemented and supported by appropriate user awareness.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.8",
        title: "Management of technical vulnerabilities",
        description:
          "Information about technical vulnerabilities of information systems in use shall be obtained. Exposure to such vulnerabilities shall be evaluated and appropriate measures taken.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.9",
        title: "Configuration management",
        description:
          "Configurations, including security configurations, of hardware, software, services, and networks shall be established, documented, implemented, monitored, and reviewed.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.15",
        title: "Logging",
        description:
          "Logs that record activities, exceptions, faults, and other relevant events shall be produced, stored, protected, and analysed.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.16",
        title: "Monitoring activities",
        description:
          "Networks, systems, and applications shall be monitored for anomalous behaviour and appropriate actions taken to evaluate potential information security incidents.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.24",
        title: "Use of cryptography",
        description:
          "Rules for the effective use of cryptography, including cryptographic key management, shall be defined and implemented.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.25",
        title: "Secure development life cycle",
        description:
          "Rules for the secure development of software and systems shall be established and applied.",
        category: "A.8 - Technological Controls",
      },
      {
        controlId: "A.8.28",
        title: "Secure coding",
        description:
          "Secure coding principles shall be applied to software development.",
        category: "A.8 - Technological Controls",
      },
    ],
  },
];

export function getFrameworkById(id: string): FrameworkDefinition | undefined {
  return FRAMEWORKS.find((f) => f.id === id);
}

export function getFrameworkControls(frameworkId: string): FrameworkControl[] {
  const fw = getFrameworkById(frameworkId);
  return fw?.controls ?? [];
}
