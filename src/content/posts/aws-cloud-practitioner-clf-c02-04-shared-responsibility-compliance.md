---
title: "AWS Cloud Practitioner (CLF-C02) — Part 4: Shared Responsibility Model, Governance and Compliance"
description: "Who secures what on AWS, how responsibility shifts between EC2, RDS, Lambda and S3, where to find compliance reports, CloudTrail vs CloudWatch vs Config, AWS Organizations and SCPs, Control Tower, and encryption with KMS."
published: 2026-12-26
pubDate: 2026-12-26T12:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-04-shared-responsibility-compliance
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - security
  - compliance
  - governance
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 4
  total: 10
---

With Domain 1 done, we move to Domain 2, **Security and Compliance**, the largest domain on the exam at 30%. This part covers the foundations:

- **2.1** The AWS shared responsibility model.
- **2.2** Security, governance and compliance concepts: where compliance reports live, auditing and logging, multi-account governance, and encryption.

Part 5 will then go through IAM and the individual security services (GuardDuty, Inspector, Shield, WAF and friends).

---

## The shared responsibility model

Security on AWS is a partnership. AWS sums it up in two phrases you should memorize:

- **AWS is responsible for security *of* the cloud.** The physical data centers, hardware, networking, and the software that runs AWS services.
- **The customer is responsible for security *in* the cloud.** Your data, who can access it, and how you configure the services you use.

| AWS (security OF the cloud) | Customer (security IN the cloud) |
|-----------------------------|----------------------------------|
| Physical security of data centers | Customer data and its classification |
| Hardware, storage and networking infrastructure | Identity and access management (users, roles, permissions) |
| Virtualization layer (hypervisor) | Guest operating system patching on EC2 |
| Global infrastructure: Regions, Availability Zones, edge locations | Application code and its security |
| Managed service software (for example the RDS engine patching, the Lambda runtime platform) | Network and firewall configuration (security groups, network ACLs) |
| | Encryption choices for data at rest and in transit |

### Responsibility shifts with the service

The more managed the service, the more AWS takes on. This is the single most tested idea in this task statement.

| | Amazon EC2 (IaaS) | Amazon RDS (managed) | AWS Lambda (serverless) | Amazon S3 (abstracted) |
|---|---|---|---|---|
| Physical hosts, network, facilities | AWS | AWS | AWS | AWS |
| Operating system patching | **Customer** | AWS | AWS | AWS |
| Database engine / runtime patching | **Customer** (if self-installed) | AWS | AWS | n/a |
| Application code | Customer | Customer | Customer | n/a |
| Security groups / network access | Customer | Customer | Customer (if in a VPC) | n/a |
| Data, access policies, encryption settings | Customer | Customer | Customer | Customer |

> **Exam tip:** "Who patches the guest OS on an EC2 instance?" → **customer**. "Who patches the database engine on Amazon RDS?" → **AWS**. "Who is responsible for the data stored in S3?" → always the **customer**.

### Shared controls

Some controls apply to both sides, each in its own context:

- **Patch management:** AWS patches the infrastructure; you patch your guest OS and applications.
- **Configuration management:** AWS configures its infrastructure devices; you configure your OS, databases and applications.
- **Awareness and training:** AWS trains its employees; you train yours.

There are also **customer-specific controls**, which are purely yours, such as routing or zoning data into specific security environments.

And one control is **fully inherited** from AWS: **physical and environmental controls**. You never need to (and cannot) audit the AWS data center floor yourself.

---

## Compliance: where to find the paperwork

### AWS Artifact

**AWS Artifact** is the self-service portal for AWS security and compliance documents. It has two parts:

- **Reports:** AWS's own audit reports and certifications, such as **SOC** reports, **ISO** certifications and **PCI DSS** attestations. You download them and hand them to your auditors or regulators.
- **Agreements:** review, accept and track agreements with AWS for one account or across your organization. The classic example is the **Business Associate Addendum (BAA)** for organizations subject to HIPAA.

Artifact documents and agreements are **free of charge**.

> **Exam tip:** "An auditor asks for AWS's SOC 2 report" or "where can I download AWS compliance reports?" → **AWS Artifact**. Every time.

On banking projects, this is a real routine. The bank's risk team asks for the provider's audit reports during vendor due diligence, and the answer is to download them from Artifact. The reports prove AWS's side. Your own controls still need your own evidence.

### Compliance programs vary by geography, industry and service

- AWS participates in many **compliance programs**: global (ISO 27001, SOC), industry (PCI DSS for card payments, HIPAA for healthcare) and regional or national ones.
- **Not every service is in scope for every program.** AWS publishes a "Services in Scope by Compliance Program" list. If a workload must be PCI DSS compliant, check that each service you use is in scope.
- **Data residency:** you choose the AWS Regions where your content is stored. AWS states that it will not move or replicate your content outside your chosen Regions without your agreement, except where needed to provide a service you started or to comply with the law. This matters a lot for regulators who require data to stay in-country.
- Using a compliant provider **does not make your workload compliant automatically**. Compliance is also shared.

---

## Governance and auditing: the three services everyone mixes up

| Service | Answers the question | Think of it as |
|---------|----------------------|----------------|
| **AWS CloudTrail** | **Who** did **what**, **when**, from **where**? (API calls and console actions) | The audit log / security camera |
| **Amazon CloudWatch** | **How** is my system performing? (metrics, logs, alarms) | The health monitor |
| **AWS Config** | **What** does my resource configuration look like, how did it **change**, and is it **compliant**? | The configuration history and compliance checker |

> **Exam tip:** "Which user deleted the S3 bucket?" → **CloudTrail**. "Alert when CPU goes above 80%" → **CloudWatch**. "Check whether all EBS volumes are encrypted, and show how a security group changed over time" → **AWS Config**.

### AWS CloudTrail

- Records actions taken by users, roles and AWS services as **events**, whether they came from the console, CLI, SDKs or APIs.
- **Event history** is on by default and shows the **last 90 days** of management events per Region, at no CloudTrail charge.
- For longer retention, create a **trail** that delivers events to an **S3 bucket** (optionally to CloudWatch Logs and EventBridge too). A trail can cover all accounts in an organization.

A common pattern, and one most bank auditors expect: an organization trail that writes all accounts' events into a dedicated, locked-down log archive account.

### AWS Config

- Records the configuration of your resources and keeps a **history** of changes.
- **Config rules** evaluate resources against desired settings and flag noncompliant ones. You can attach **remediation**.
- **Conformance packs** bundle rules into a deployable unit, with templates mapped to frameworks such as PCI DSS, HIPAA and NIST.
- **Aggregators** pull configuration and compliance data from many accounts and Regions into one view.

> **Note:** **AWS Audit Manager**, which automated audit evidence collection, is no longer open to new customers and is in maintenance mode. AWS now points customers to AWS Config conformance packs and related services for compliance management. You may still see it in older practice questions.

### Access reports

The exam guide mentions "reporting with access reports". In IAM:

- The **IAM credential report** is a CSV listing every IAM user and the status of their credentials: passwords, access keys (with last-used dates), MFA and certificates. Useful for audits and for finding unused credentials.
- **Last accessed information** in IAM shows when a user, role or policy last used each service, which helps you remove permissions nobody uses (least privilege).

---

## Multi-account governance

### AWS Organizations

**AWS Organizations** lets you manage many AWS accounts centrally.

- One **management account** and many **member accounts**, grouped into **organizational units (OUs)** such as Security, Production and Sandbox.
- **Consolidated billing:** one bill for all accounts, with combined usage for volume pricing (more in Part 10).
- **Service control policies (SCPs)** set the **maximum permissions** for IAM users and roles in member accounts.

Things the exam likes to test about SCPs:

- SCPs **do not grant** permissions. They only set a guardrail. A user still needs an IAM policy that allows the action.
- SCPs affect all users and roles in member accounts, **including the root user** of those accounts.
- SCPs **do not affect the management account**.
- Effective permissions are the intersection of what the SCPs allow and what IAM policies allow.

Organizations also offers **resource control policies (RCPs)**, which set maximum permissions on the *resources* in member accounts rather than on the identities.

### AWS Control Tower

**AWS Control Tower** sets up and governs a secure multi-account environment based on best practices. It builds on Organizations rather than replacing it.

- **Landing zone:** a ready-made, well-architected multi-account environment.
- **Controls** (also called guardrails): **preventive** (stop actions), **detective** (find noncompliant resources) and **proactive** (check resources before they are provisioned).
- **Account Factory:** a template to provision new accounts with approved settings.
- **Dashboard:** a central view of accounts, enabled controls and noncompliant resources.

> **Exam tip:** "Set up a new multi-account environment quickly following AWS best practices" → **Control Tower**. "Restrict which services member accounts can use" → **SCPs in AWS Organizations**.

---

## Encryption

The exam expects you to know the two states of data and the main services.

| | Encryption **at rest** | Encryption **in transit** |
|---|---|---|
| Protects | Data stored on disk (S3, EBS, RDS, DynamoDB...) | Data moving across a network |
| Typical mechanism | Keys managed in **AWS KMS** | **TLS** (HTTPS), VPN tunnels |
| Example | Encrypting an RDS database and its backups | HTTPS between users and a load balancer |

### AWS Key Management Service (AWS KMS)

- Creates and controls the **cryptographic keys** used to encrypt your data, and integrates with most AWS services.
- Keys are protected by **FIPS 140-3 validated hardware security modules (HSMs)** and never leave KMS unencrypted.
- Access is controlled with **key policies**, and key usage can be audited in CloudTrail.
- Three key types:

| Key type | Who manages it | Rotation |
|----------|----------------|----------|
| **Customer managed key** | You create and control it (policy, enable/disable, deletion) | Optional automatic rotation |
| **AWS managed key** | Created in your account by an AWS service on your behalf (a legacy type no longer created for new services) | Automatic, yearly |
| **AWS owned key** | Owned and managed by AWS, used across many accounts, not visible in your account | Depends on the service |

### Related services

- **AWS CloudHSM:** dedicated, single-tenant HSMs that **you** manage. Choose it when a regulation requires you to have exclusive control of the HSM. KMS is the default answer otherwise.
- **AWS Certificate Manager (ACM):** provisions and manages **SSL/TLS certificates** for encryption in transit and handles renewal for certificates used with integrated services such as load balancers and CloudFront.

> **Exam tip:** "Create and manage encryption keys" → **KMS**. "Dedicated hardware for keys under the customer's sole control" → **CloudHSM**. "HTTPS certificates" → **ACM**.

---

## Practice questions

**1.** Under the shared responsibility model, which task is the customer's responsibility when using Amazon EC2?
- A. Patching the hypervisor
- B. Replacing failed hard drives
- C. Patching the guest operating system
- D. Physical security of the data center

**2.** An external auditor needs AWS's latest SOC report and PCI DSS attestation. Where should the company get them?
- A. AWS Config
- B. AWS Artifact
- C. AWS CloudTrail
- D. AWS Trusted Advisor

**3.** A security team needs to find out which IAM user terminated a production EC2 instance yesterday. Which service provides this information?
- A. Amazon CloudWatch
- B. AWS Config
- C. AWS CloudTrail
- D. AWS Organizations

**4.** A company wants to ensure that no account in its organization, except the management account, can use services outside an approved list. What should it use?
- A. IAM credential report
- B. Service control policies (SCPs)
- C. AWS Artifact agreements
- D. Security groups

**5.** Which responsibility moves from the customer to AWS when a company migrates a self-managed database on EC2 to Amazon RDS?
- A. Managing database user permissions
- B. Patching the database engine and operating system
- C. Classifying the data stored in the database
- D. Configuring which networks can reach the database

**6.** A company must continuously check that all its S3 buckets block public access and keep a history of configuration changes for its auditors. Which service fits best?
- A. AWS Config
- B. Amazon CloudWatch
- C. AWS Certificate Manager
- D. AWS KMS

<details>
<summary>Answers</summary>

1. **C.** On EC2 the customer owns the guest OS. The hypervisor, hardware and facilities are AWS's job.
2. **B.** AWS Artifact is where you download AWS compliance reports such as SOC and PCI DSS.
3. **C.** CloudTrail records who made which API call and when. CloudWatch is for metrics and logs, Config for configuration state.
4. **B.** SCPs set the maximum permissions for member accounts. They do not apply to the management account, which matches the requirement.
5. **B.** With RDS, AWS patches the OS and database engine. Data classification, database users and network access stay with the customer.
6. **A.** AWS Config rules check configuration compliance, and Config keeps the configuration history.

</details>

---

## Key takeaways

- **AWS: security OF the cloud. Customer: security IN the cloud.** The split shifts toward AWS as services become more managed (EC2 → RDS → Lambda/S3).
- Customer data, access and encryption choices are **always** the customer's responsibility.
- Compliance reports → **AWS Artifact** (free). Compliance scope varies by service and Region.
- **CloudTrail** = who did what. **CloudWatch** = performance and alarms. **Config** = configuration history and compliance.
- **Organizations + SCPs** set guardrails across accounts; SCPs never grant permissions and do not affect the management account. **Control Tower** builds a governed landing zone.
- Encryption at rest → **KMS** (or **CloudHSM** for dedicated HSMs). In transit → **TLS** with **ACM** certificates.

**Next up, Part 5:** IAM and the AWS security services: root user best practices, users, groups, roles and policies, MFA, IAM Identity Center, and services like GuardDuty, Inspector, Shield and WAF.

## References

- [AWS Shared Responsibility Model](https://aws.amazon.com/compliance/shared-responsibility-model/)
- [What is AWS Artifact?](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html)
- [Service control policies (SCPs), AWS Organizations User Guide](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html)
- [What is AWS CloudTrail?](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html)
