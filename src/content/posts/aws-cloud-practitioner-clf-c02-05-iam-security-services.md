---
title: "AWS CLF-C02 Part 5: IAM and Security Services"
description: "Root user rules, IAM users, groups, roles and policies, MFA, and how to tell GuardDuty, Inspector, Macie, Shield and WAF apart for CLF-C02."
published: 2027-01-02T01:00:00.000Z
draft: true
pubDate: 2027-01-02T01:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-05-iam-security-services
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - iam
  - security
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 5
  total: 10
---

Part 4 drew the line between what AWS secures and what you secure. This part covers the tools you use on your side of that line. We stay in Domain 2, **Security and Compliance** (30% of the exam, the second-largest domain), and look at two things: **identity** (who can do what) and the **security services** that detect and block threats.

There are many security services with similar names. The trick for the exam is to learn one short sentence per service and the keyword that points to it.

---

## The root user

When you create an AWS account, you get one identity that has full access to everything: the **root user**. It signs in with the email address and password used to create the account.

AWS's guidance is simple: **do not use the root user for everyday tasks.** Use it only for the few tasks that require it, then lock it away.

**Root user best practices** (from the IAM documentation):

- Use a strong password and protect it.
- Turn on **MFA** for the root user.
- **Don't create access keys** for the root user.
- Use a group email address for the root user, not one person's mailbox.
- Restrict access to account recovery mechanisms, and monitor root user activity.
- Create an administrative identity (AWS recommends one in IAM Identity Center) for daily work.

**Tasks that only the root user can do** (common exam examples):

| Task | Why it is root-only |
|------|---------------------|
| Change account settings such as the root email or root password | Account-level identity |
| Close the AWS account | Irreversible account action |
| Restore IAM user permissions when an admin locked everyone out | Recovery path |
| Activate IAM access to the Billing and Cost Management console | Billing is locked to root by default |
| Register as a seller in the EC2 Reserved Instance Marketplace | Account-level commercial action |
| Configure MFA delete on an S3 bucket | Protects against accidental deletes |

> **Exam tip:** if a question asks "which task requires the root user?", look for account-level actions (close account, change account settings, billing access). Creating an EC2 instance or an IAM user does not need root.

In banking projects, the root user of each production account should be treated like a vault key: the credentials sit with a small group, MFA is on, and any root sign-in raises an alert.

---

## IAM building blocks

**AWS Identity and Access Management (IAM)** controls who is authenticated (signed in) and authorized (has permissions) to use AWS resources. IAM is global, not tied to a Region, and there is no extra charge for it.

| Concept | What it is | Typical use |
|---------|-----------|-------------|
| **IAM user** | A long-term identity for one person or application, with a password and/or access keys | Legacy setups, break-glass access |
| **IAM group** | A collection of IAM users. Attach a policy once, every member gets it | "Developers", "Auditors" |
| **IAM role** | An identity with permissions but **no long-term credentials**. Whoever assumes it gets temporary credentials | EC2 instances, Lambda functions, cross-account access, federated users |
| **IAM policy** | A JSON document that allows or denies actions on resources | Attached to users, groups or roles |

A few rules that show up in questions:

- Groups contain users only. A group cannot contain another group.
- An explicit **Deny** in any policy always wins over an Allow.
- By default, a new IAM user has **no permissions**.
- When an AWS service (for example EC2) needs to call another service (for example S3), give it a **role**, never hard-coded access keys.

### Policy types worth knowing

- **Identity-based policies:** attached to a user, group or role.
- **Resource-based policies:** attached to a resource, such as an S3 bucket policy.
- **AWS managed policies:** ready-made by AWS (for example `ReadOnlyAccess`).
- **Customer managed policies:** written by you, reusable across identities.
- **Service control policies (SCPs):** set maximum permissions for accounts in AWS Organizations (covered in Part 4).

### Least privilege

The **principle of least privilege** means granting only the permissions needed to do a task, and nothing more. Start small and add permissions as needed. IAM Access Analyzer can help you find unused access and refine policies.

### MFA

**Multi-factor authentication** adds a second factor on top of a password, such as a passkey, a security key or an authenticator app. On the exam, MFA is the answer to "add an extra layer of protection to sign-in".

### Access keys vs passwords

- **Password:** for signing in to the AWS Management Console.
- **Access key ID + secret access key:** for programmatic access through the CLI, SDKs or API. Treat them like passwords, rotate them, and prefer temporary credentials from roles.

---

## IAM Identity Center

**AWS IAM Identity Center** (successor to AWS Single Sign-On) gives your workforce **one sign-in for many AWS accounts and business applications**. It can use its own user directory or connect to an existing identity provider such as Microsoft Active Directory or Okta.

Recognize it in a question by: "multiple AWS accounts", "single sign-on", "workforce identities", "use existing corporate directory".

Do not confuse it with **Amazon Cognito**, which handles sign-up and sign-in for the **customers of your app** (web and mobile users), not your employees.

| Need | Service |
|------|---------|
| Employees sign in once to many AWS accounts | IAM Identity Center |
| App end users sign up and sign in | Amazon Cognito |
| Managed Microsoft Active Directory in AWS | AWS Directory Service |
| Fine-grained permissions inside one account | IAM policies and roles |

---

## Secrets: Secrets Manager

**AWS Secrets Manager** stores secrets such as database passwords, API keys and OAuth tokens, and can **rotate them automatically** (for example for Amazon RDS credentials). Applications fetch the secret at runtime instead of keeping it in code or config files.

AWS Systems Manager **Parameter Store** can also hold configuration values and secure strings. The exam keyword that points to Secrets Manager is **automatic rotation**.

In integration work, this is where connection strings for core banking adapters and partner API keys should live, never inside a container image or a Git repository.

---

## Security services map

This is the table to memorize. One line per service, plus the keyword that usually gives it away.

| Service | What it does | Keyword in the question |
|---------|--------------|------------------------|
| **AWS Shield** | Managed DDoS protection. **Shield Standard** is automatic for all customers at no additional charge. **Shield Advanced** is paid and adds more protection, the Shield Response Team (SRT) and DDoS cost protection | "DDoS" |
| **AWS WAF** | Web application firewall. Filters HTTP(S) requests at layer 7 for CloudFront, Application Load Balancer, API Gateway and more | "SQL injection", "cross-site scripting", "block IPs or countries", "rate limiting" |
| **AWS Firewall Manager** | Central management of WAF rules, Shield Advanced, security groups, Network Firewall and more across accounts in AWS Organizations | "centrally manage firewall rules across accounts" |
| **AWS Network Firewall** | Managed network firewall for your VPCs | "filter traffic at the VPC perimeter" |
| **Amazon GuardDuty** | Threat detection. Continuously monitors for malicious activity and anomalous behavior in accounts, workloads and S3 data | "threat detection", "malicious activity", "compromised instance" |
| **Amazon Inspector** | Automated vulnerability management. Scans EC2 instances, container images in Amazon ECR and Lambda functions for software vulnerabilities and unintended network exposure | "vulnerabilities", "CVEs", "patch" |
| **Amazon Macie** | Discovers **sensitive data** (such as PII) in **Amazon S3** using machine learning and pattern matching | "PII in S3", "sensitive data" |
| **AWS Security Hub** | One place to see and prioritize security issues. Correlates signals from GuardDuty, Inspector, Macie and Security Hub CSPM | "single view of security findings", "prioritize" |
| **AWS Security Hub CSPM** | Cloud security posture management: automated checks against best practices and standards such as CIS and PCI DSS (this capability used to be called just "Security Hub") | "security best practice checks", "posture score" |
| **Amazon Detective** | Analyzes and investigates to find the **root cause** of security findings | "investigate", "root cause" |
| **AWS Secrets Manager** | Stores and rotates secrets | "rotate database credentials" |

> **Naming note:** AWS now has a newer, unified **AWS Security Hub** and the original posture service renamed to **AWS Security Hub CSPM**. For the exam, "Security Hub" still means the central place that aggregates findings and checks your posture.

### Classic confusions

- **GuardDuty vs Inspector:** GuardDuty watches for **active threats** (suspicious API calls, crypto-mining traffic). Inspector looks for **weaknesses** in software (known vulnerabilities). Threat vs vulnerability.
- **GuardDuty vs Detective:** GuardDuty **raises** a finding. Detective helps you **investigate** it.
- **Macie vs Inspector:** Macie is about **data** in S3. Inspector is about **software** on compute.
- **WAF vs Shield:** WAF filters **malicious web requests** by rules. Shield absorbs **DDoS** floods. They work well together.
- **Security Hub vs GuardDuty:** GuardDuty produces findings. Security Hub collects findings from many services in one place.

---

## Security groups vs network ACLs

Both filter network traffic inside a VPC, at different levels.

| | Security group | Network ACL (NACL) |
|---|----------------|---------------------|
| Applies to | An instance's network interface (resource level) | A subnet |
| State | **Stateful**: return traffic is allowed automatically | **Stateless**: return traffic needs its own rule |
| Rules | **Allow** rules only | **Allow and Deny** rules |
| Rule evaluation | All rules are evaluated together | Rules are evaluated in number order, first match wins |
| Default (custom) | New security group: no inbound allowed, all outbound allowed | Custom NACL: denies all until you add rules |

> **Exam tip:** "block a specific IP address" at the network level points to a **NACL** (or WAF at the web layer), because security groups cannot deny.

Remember the shared responsibility model: configuring security groups and NACLs is **your** job.

---

## Practice questions

**1.** A company just created a new AWS account. What should it do first with the root user?
- A. Create access keys for the root user to use with the CLI
- B. Enable MFA on the root user and create an administrative identity for daily work
- C. Share the root password with all administrators
- D. Delete the root user

**2.** An application running on Amazon EC2 needs to read objects from an S3 bucket. What is the most secure way to grant access?
- A. Store an IAM user's access keys in the application config file
- B. Use the root user's access keys
- C. Attach an IAM role with the required S3 permissions to the instance
- D. Make the bucket public

**3.** A security team wants to automatically discover credit card numbers and other personal data stored in Amazon S3. Which service should it use?
- A. Amazon Inspector
- B. Amazon Macie
- C. Amazon GuardDuty
- D. AWS Shield

**4.** Which service continuously analyzes account and network activity to detect malicious behavior, such as an EC2 instance talking to a known command-and-control server?
- A. Amazon GuardDuty
- B. AWS WAF
- C. Amazon Detective
- D. AWS Secrets Manager

**5.** A company needs to block a single malicious IP address from reaching every instance in a subnet. Which feature can do this?
- A. A security group inbound rule
- B. A network ACL deny rule
- C. An IAM policy
- D. AWS Shield Standard

**6.** A company wants its employees to sign in once and access 20 AWS accounts with the right permissions in each. Which service fits best?
- A. Amazon Cognito
- B. IAM users in each account
- C. AWS IAM Identity Center
- D. AWS Secrets Manager

**7.** Which of the following are recommended practices for the AWS account root user? (Choose TWO.)
- A. Create access keys for automation scripts
- B. Enable MFA
- C. Use it for daily administration
- D. Use it only for tasks that require it
- E. Share its password with the operations team

<details>
<summary>Answers</summary>

1. **B.** Protect the root user with MFA and use another identity for daily tasks. AWS says not to create root access keys, and you cannot delete the root user.
2. **C.** Roles give temporary credentials that rotate automatically. Long-term keys in config files are a common cause of leaks.
3. **B.** Macie discovers sensitive data in S3. Inspector scans software for vulnerabilities.
4. **A.** GuardDuty is the threat detection service. Detective is for investigating findings afterwards.
5. **B.** NACLs support deny rules at the subnet level. Security groups only have allow rules.
6. **C.** IAM Identity Center provides single sign-on across many AWS accounts. Cognito is for end users of your applications.
7. **B and D.** Protect the root user with MFA and keep it for root-only tasks. AWS advises against root access keys, daily use and shared credentials.

</details>

---

## Key takeaways

- Lock away the **root user**: MFA, no access keys, use it only for root-only tasks.
- **Users, groups, roles, policies**: roles give temporary credentials and are the right choice for AWS services and cross-account access.
- **Least privilege** and **MFA** are the default answers to "how to make access more secure".
- **IAM Identity Center** for workforce single sign-on, **Cognito** for app users.
- Learn the security services by keyword: DDoS → Shield, web exploits → WAF, threats → GuardDuty, vulnerabilities → Inspector, PII in S3 → Macie, root cause → Detective, single view → Security Hub.
- **Security groups** are stateful and allow-only. **NACLs** are stateless and support deny.

**Next up, Part 6:** AWS global infrastructure (Regions, Availability Zones, edge locations, Local Zones, Outposts) and the ways to deploy and connect to AWS.

## References

- [AWS account root user (IAM User Guide)](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html)
- [Root user best practices for your AWS account](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html)
- [Overview of Amazon Web Services: Security, identity, and compliance](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/security-services.html)
- [What are AWS WAF, AWS Shield Advanced, and AWS Firewall Manager?](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html)
