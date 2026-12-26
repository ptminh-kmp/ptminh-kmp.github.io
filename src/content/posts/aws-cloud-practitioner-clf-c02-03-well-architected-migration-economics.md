---
title: "AWS Cloud Practitioner (CLF-C02) — Part 3: Well-Architected Framework, Migration Strategies and Cloud Economics"
description: "The six Well-Architected pillars, the AWS Cloud Adoption Framework, the 7 Rs of migration, the tools that move servers and data, and how cloud economics really works (TCO, fixed vs variable cost, BYOL, rightsizing)."
published: 2026-12-26
pubDate: 2026-12-26T11:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-03-well-architected-migration-economics
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - well-architected
  - migration
  - cloud-economics
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 3
  total: 10
---

Part 2 explained what the cloud is. This part finishes Domain 1, **Cloud Concepts**, with three topics the exam guide lists as separate task statements:

- **1.2** Design principles: the AWS Well-Architected Framework.
- **1.3** Migration: the AWS Cloud Adoption Framework (AWS CAF) and migration strategies.
- **1.4** Cloud economics: fixed vs variable cost, licensing, rightsizing, economies of scale.

These are "concept" questions. You rarely need deep technical detail, but you must match a keyword in the question to the right pillar, perspective or strategy.

---

## The AWS Well-Architected Framework

The Well-Architected Framework is AWS's collection of best practices for designing and running workloads in the cloud. It is organized into **six pillars**. Each pillar has design principles and a set of questions you can use to review a workload.

| Pillar | Focus | Keywords that point to it |
|--------|-------|---------------------------|
| **Operational Excellence** | Running and monitoring systems, improving processes over time | Automate changes, infrastructure as code, small reversible changes, learn from failures, runbooks |
| **Security** | Protecting data, systems and assets | Least privilege, traceability, encryption, protect data in transit and at rest |
| **Reliability** | Recovering from failure and meeting demand | Automatic recovery, test recovery procedures, scale horizontally, stop guessing capacity, multi-AZ |
| **Performance Efficiency** | Using compute resources efficiently as demand and technology change | Right resource type, go global in minutes, serverless, experiment more often |
| **Cost Optimization** | Delivering business value at the lowest price point | Pay only for what you use, measure efficiency, stop spending on data center operations, analyze spend |
| **Sustainability** | Minimizing the environmental impact of running workloads | Maximize utilization, use managed services, reduce downstream impact, understand your footprint |

> **Exam tip:** the pillar list in the exam guide is exactly these six. Older material lists only five, because **Sustainability** was added later. If an answer option is missing Sustainability, it is outdated.

### Pillars that look alike

The exam likes to test the borders between pillars:

- **Reliability vs Performance Efficiency.** "The system must recover automatically when an instance fails" is Reliability. "Choose the instance type that best fits the workload" is Performance Efficiency.
- **Cost Optimization vs Sustainability.** Both like high utilization. If the question talks about money, it is Cost Optimization. If it talks about energy, carbon or environmental impact, it is Sustainability.
- **Operational Excellence vs Reliability.** "Make frequent, small, reversible changes" and "anticipate failure with game days" belong to Operational Excellence. "Automatically recover from failure" belongs to Reliability.
- **Security** is the easy one: anything about identity, permissions, encryption or audit trails.

### The AWS Well-Architected Tool

The **AWS Well-Architected Tool** is a service in the console where you define a workload, answer the pillar questions, and get a list of high-risk and medium-risk issues with improvement plans. There is **no additional charge** for the tool itself; you pay only for the AWS resources you run.

AWS also publishes **lenses**, which extend the framework with extra questions for a specific industry or technology. In regulated industries like banking, running a lens review before a go-live is a cheap way to find gaps before the auditors do.

---

## Migration: the AWS Cloud Adoption Framework (AWS CAF)

The Well-Architected Framework is about *workloads*. The **AWS CAF** is about the *organization*: how a company prepares people, processes and technology to adopt the cloud successfully.

### Business outcomes

The exam guide lists the benefits AWS CAF helps you achieve. Learn these four:

- **Reduced business risk**
- **Improved environmental, social and governance (ESG) performance**
- **Increased revenue**
- **Increased operational efficiency**

### The six perspectives

AWS CAF groups its capabilities into six perspectives. The first three are business-focused, the last three are technical.

| Perspective | Concerned with | Typical stakeholders |
|-------------|----------------|----------------------|
| **Business** | Making sure cloud investments support business goals and outcomes | CEO, CFO, COO, strategy owners |
| **People** | Culture, organization structure, leadership, skills and training | HR, people leaders |
| **Governance** | Orchestrating cloud initiatives to maximize benefits and reduce risk; program management, cost and risk management | CIO, program managers, risk owners |
| **Platform** | Building a scalable hybrid cloud platform; architecture and engineering | CTO, architects, engineers |
| **Security** | Confidentiality, integrity and availability of data and workloads | CISO, security teams |
| **Operations** | Making sure cloud services are delivered at the level the business needs | IT operations, SRE, support managers |

> **Exam tip:** "staff need new skills" or "change management" → **People**. "Manage cloud spend and risk across programs" → **Governance**. "Design the architecture" → **Platform**.

### The four phases of the journey

AWS CAF describes an iterative journey:

1. **Envision:** identify and prioritize transformation opportunities tied to business outcomes.
2. **Align:** find capability gaps across the six perspectives and align stakeholders.
3. **Launch:** deliver pilot initiatives in production and show incremental value.
4. **Scale:** expand successful pilots to the desired scale and keep the benefits going.

---

## The 7 Rs of migration

When you plan a migration, each application gets a strategy. AWS Prescriptive Guidance names seven:

| Strategy | What it means | Nickname / example |
|----------|---------------|--------------------|
| **Retire** | Decommission or archive the application | "Nobody uses this report server anymore" |
| **Retain** | Keep it in the source environment for now, maybe revisit later | Mainframe core banking that is not ready to move |
| **Rehost** | Move to AWS without changes | **Lift and shift** to EC2 |
| **Relocate** | Move to a cloud version of the same platform, or to another VPC, Region or account, without rewriting | Moving a VMware-based environment as-is |
| **Repurchase** | Replace with a different product, often SaaS | **Drop and shop**: on-premises CRM → SaaS CRM |
| **Replatform** | Move with some optimization, without changing the core architecture | **Lift, tinker and shift**: self-managed database → Amazon RDS |
| **Refactor / re-architect** | Change the architecture to use cloud-native features | Monolith → microservices with Lambda and containers |

Effort and benefit both rise as you go from Rehost to Refactor. A typical large migration mixes all seven.

> **Exam tip:** "fastest migration with minimal changes" → **Rehost**. "Move the database to a managed service but keep the app the same" → **Replatform**. "Need to improve agility and scalability using cloud-native features" → **Refactor**.

---

## Tools that help you migrate

You do not need configuration details, just which tool fits which job.

| Need | Service | Notes |
|------|---------|-------|
| Build a business case and TCO estimate | **Migration Evaluator** | Analyzes your on-premises inventory and models rightsized EC2 and licensing options. No charge |
| Discover, assess, plan and run migrations with AI agents | **AWS Transform** | The current home for migration assessment and planning |
| Rehost servers (lift and shift) | **AWS Transform MGN** | Formerly **AWS Application Migration Service (MGN)**. Continuously replicates source servers to AWS, then you cut over |
| Migrate databases | **AWS Database Migration Service (AWS DMS)** | Source stays available during migration. Supports same-engine and cross-engine moves, plus ongoing replication to keep source and target in sync |
| Convert a database schema to a new engine | **DMS Schema Conversion** / **AWS Schema Conversion Tool (AWS SCT)** | Used for heterogeneous moves, for example Oracle → Amazon Aurora PostgreSQL |
| Move files and objects online | **AWS DataSync** | Transfers data between on-premises storage (NFS, SMB, HDFS, object storage), other clouds and AWS storage |
| Move data offline at scale | **AWS Data Transfer Terminals** | Reserve a slot at an AWS facility and upload from your own storage devices |
| Import VM images | **VM Import/Export** | Bring existing virtual machine images into EC2 |

> **Exam tip on DMS:** "migrate a database with minimal downtime" or "database replication" → **AWS DMS**. If the engines differ, add **schema conversion**.

> **Note on older material:** many courses and practice tests still use **AWS Snowball Edge** (the Snow Family) as the answer for "move petabytes offline when the network is too slow". AWS no longer offers Snow Family devices to new customers; existing customers can keep using them. If a question still names Snowball, recognize it as the physical, offline transfer option. Likewise, **AWS Migration Hub** and **AWS Application Discovery Service** are closed to new customers, and AWS points to **AWS Transform** instead.

---

## Cloud economics

### Fixed vs variable cost

| | On-premises | AWS Cloud |
|---|-------------|-----------|
| Spending model | **Fixed**, mostly **CapEx**: buy hardware upfront and depreciate it | **Variable**, mostly **OpEx**: pay for what you use |
| Capacity | Sized for peak, often idle | Scales with demand |
| Risk | You own unused capacity | You can stop paying when you stop using |

### What on-premises really costs

The exam wants you to know that the server price is only part of the bill. On-premises costs include:

- **Hardware:** servers, storage, network gear, and their replacement cycles.
- **Facilities:** data center space, power, cooling, physical security.
- **Software licenses** and support contracts.
- **People:** staff to install, patch, monitor and maintain everything.
- **Opportunity cost:** time spent on infrastructure instead of products.

Comparing all of these against cloud costs is called **Total Cost of Ownership (TCO)** analysis. A fair TCO comparison includes the indirect costs (labor, facilities, idle capacity), not just the monthly server price.

### Licensing: BYOL vs license included

| Model | How it works | When it fits |
|-------|-------------|--------------|
| **License included** | The software license is in the hourly price (for example, Windows Server on EC2 or some RDS engines) | No existing licenses, want simplicity and flexibility |
| **Bring Your Own License (BYOL)** | You use licenses you already own, subject to the vendor's terms | Existing investment in licenses; some licenses need **Dedicated Hosts** |

**AWS License Manager** helps you track license usage and enforce limits across accounts and on-premises.

### Rightsizing

**Rightsizing** means matching instance types and sizes to the actual workload, based on measured usage. On-premises, servers are sized for a five-year peak. In the cloud you can start smaller and change size later. It is usually the first and cheapest cost optimization.

### Automation and economies of scale

- **Automation** (infrastructure as code, auto scaling, scheduled start and stop) cuts labor, reduces human error, and makes environments repeatable.
- **Economies of scale:** AWS buys at massive volume and passes savings on through lower prices. You benefit without negotiating it yourself.

In my experience with bank migration business cases, the biggest swings in TCO usually come from licenses and from honest numbers on server utilization, not from the hardware itself.

---

## Practice questions

**1.** A company wants to reduce the energy consumed by its workloads and track its carbon footprint. Which Well-Architected pillar does this goal belong to?
- A. Cost Optimization
- B. Performance Efficiency
- C. Sustainability
- D. Operational Excellence

**2.** A team plans to move a self-managed MySQL database from an EC2 instance to Amazon RDS, with no changes to the application code. Which migration strategy is this?
- A. Rehost
- B. Replatform
- C. Refactor
- D. Repurchase

**3.** Which AWS CAF perspective focuses on staff skills, training and organizational change?
- A. Business
- B. Governance
- C. People
- D. Operations

**4.** A bank needs to migrate an on-premises Oracle database to Amazon Aurora PostgreSQL while keeping the source database available for customers. Which combination fits best?
- A. AWS DataSync and VM Import/Export
- B. AWS DMS with schema conversion
- C. AWS Transform MGN only
- D. AWS Well-Architected Tool

**5.** A company already owns Microsoft SQL Server licenses and wants to use them on AWS. Which licensing approach is this?
- A. License included
- B. Bring Your Own License (BYOL)
- C. Savings Plans
- D. Consolidated billing

<details>
<summary>Answers</summary>

1. **C.** Energy use and carbon footprint are Sustainability. Cost Optimization would be the answer only if the goal were about money.
2. **B.** Moving to a managed service with some optimization but no architecture change is Replatform ("lift, tinker and shift").
3. **C.** The People perspective covers culture, leadership, skills and organizational change.
4. **B.** AWS DMS moves the data while the source stays available, and schema conversion handles the engine change from Oracle to PostgreSQL. Transform MGN rehosts whole servers, not cross-engine database migrations.
5. **B.** Using licenses you already own is BYOL. Savings Plans and consolidated billing are pricing and billing features (Part 10).

</details>

---

## Key takeaways

- Six Well-Architected pillars: **Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability**.
- The **Well-Architected Tool** reviews workloads against the pillars at no extra charge.
- **AWS CAF**: six perspectives (Business, People, Governance, Platform, Security, Operations), four phases (Envision, Align, Launch, Scale).
- **7 Rs**: Retire, Retain, Rehost, Relocate, Repurchase, Replatform, Refactor.
- Database migration → **AWS DMS** (+ schema conversion when engines differ). Server rehost → **AWS Transform MGN**.
- Cloud economics: fixed → variable cost, full **TCO** includes indirect costs, **BYOL** vs license included, **rightsizing** first.

**Next up, Part 4:** the shared responsibility model, governance and compliance: AWS Artifact, CloudTrail, AWS Config, AWS Organizations and encryption.

## References

- [AWS Well-Architected Framework: What is AWS Well-Architected?](https://docs.aws.amazon.com/wellarchitected/latest/userguide/waf.html)
- [AWS Cloud Adoption Framework](https://aws.amazon.com/cloud-adoption-framework/)
- [AWS Prescriptive Guidance: About the migration strategies](https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html)
- [What is AWS Database Migration Service?](https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html)
