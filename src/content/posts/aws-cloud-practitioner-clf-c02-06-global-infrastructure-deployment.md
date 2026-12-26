---
title: "AWS Cloud Practitioner (CLF-C02) — Part 6: Global Infrastructure and Ways to Deploy on AWS"
description: "Regions, Availability Zones, edge locations, Local Zones, Wavelength and Outposts, how to choose a Region, and the ways to deploy and connect to AWS (console, CLI, SDK, CloudFormation, CDK, VPN, Direct Connect) for the CLF-C02 exam."
published: 2026-12-26
pubDate: 2026-12-26T14:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-06-global-infrastructure-deployment
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - global-infrastructure
  - infrastructure-as-code
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 6
  total: 10
---

With security covered, we move into Domain 3, **Cloud Technology and Services** (34% of the exam, the biggest chunk). Before talking about individual services, you need to know **where** AWS runs them and **how** you get your workloads there.

This part answers three questions the exam keeps asking in different forms:

1. What are Regions, Availability Zones and the other location types?
2. How do you pick a Region?
3. How do you deploy to AWS and connect your own network to it?

---

## The building blocks of the AWS global infrastructure

### Regions

A **Region** is a separate geographic area, for example `ap-southeast-1` (Singapore). Each Region is designed to be **isolated from other Regions** for fault tolerance and stability.

Key points:

- Most services are **regional**: a resource you create lives in the Region you chose.
- AWS does **not** replicate your data to another Region unless you set that up.
- A few services are **global**, such as IAM, Amazon Route 53 and Amazon CloudFront.

### Availability Zones (AZs)

An **Availability Zone** is one or more discrete data centers with redundant power, networking and connectivity, in separate facilities. According to AWS:

- Each Region has **at least three** AZs.
- AZs are physically separated by a meaningful distance (many kilometers), but all AZs in a Region are within **100 km** of each other.
- AZs are linked with low-latency, high-bandwidth, redundant networking.

Because AZs are isolated, a fire or flood should affect only one of them. That is why the standard answer for **high availability** is: deploy across **multiple AZs**. For protection against a whole-Region event (disaster recovery), go **multi-Region**.

### Edge locations

**Edge locations** (points of presence) are sites in many cities worldwide that bring content and network entry points closer to users. They are used by services such as:

- **Amazon CloudFront** (CDN, caches content near users)
- **Amazon Route 53** (DNS)
- **AWS Global Accelerator** (routes traffic onto the AWS network close to users)
- **AWS WAF and AWS Shield** when attached to CloudFront

There are many more edge locations than Regions. You do not run EC2 instances in an edge location.

### Local Zones, Wavelength Zones and Outposts

These extend AWS closer to users or into your own building.

| Option | What it is | When it fits |
|--------|-----------|--------------|
| **AWS Local Zones** | An extension of a Region that places compute, storage, database and other select services in a metro area close to users | Workloads that need single-digit millisecond latency for users in a specific city, such as media rendering or real-time gaming |
| **AWS Wavelength Zones** | AWS compute and storage at the edge of telecom carriers' **5G networks** | Ultra-low latency apps for mobile and 5G devices |
| **AWS Outposts** | AWS infrastructure and services installed in **your own data center**, managed by AWS | Workloads that must stay on-premises for low latency, local data processing or data residency |

> **Exam tip:** "5G" → Wavelength. "In our own data center, but with AWS APIs and services" → Outposts. "Low latency for users in a specific city" → Local Zones. "Cache static content globally" → CloudFront at edge locations.

### Summary diagram

```
AWS global infrastructure
├── Region (e.g. ap-southeast-1)          isolated geographic area
│   ├── Availability Zone A               one or more data centers
│   ├── Availability Zone B
│   ├── Availability Zone C               at least 3 AZs per Region
│   └── Local Zone (optional)             extension of the Region near a city
├── Wavelength Zone                       inside a 5G carrier network
├── Edge locations                        CloudFront, Route 53, Global Accelerator
└── Outposts                              AWS racks in your data center
```

---

## How to choose a Region

AWS's architecture blog lists four main factors:

| Factor | Question to ask |
|--------|-----------------|
| **Compliance** | Do laws or regulators require the data to stay in a certain country? This can override everything else. |
| **Latency (proximity)** | Where are most of the users? Closer usually means faster. |
| **Cost** | Prices for the same service differ between Regions. |
| **Services and features** | Is the service or feature you need available in that Region yet? New services do not launch everywhere at once. |

In banking this order matters. Data residency rules from the central bank usually decide the Region first, and only then do latency and cost come in. When a local Region is not an option for core data, hybrid designs with the data kept on-premises (sometimes on Outposts) are common.

> **Exam tip:** if a question mentions **data residency** or **local regulations**, the answer is about compliance, not price or latency.

---

## Ways to interact with and deploy on AWS

Everything in AWS is an API call. The tools below are just different ways to make those calls.

| Method | What it is | Best for |
|--------|-----------|----------|
| **AWS Management Console** | Web-based UI | Learning, one-off tasks, viewing dashboards |
| **AWS CLI** | Command-line tool for calling AWS services | Scripts and automation from a terminal |
| **AWS CloudShell** | Browser-based shell in the console, with the AWS CLI preinstalled | Quick CLI work without installing anything locally |
| **AWS SDKs** | Libraries for languages such as Python, Java, JavaScript, .NET and Go | Calling AWS from your application code |
| **Infrastructure as code (IaC)** | Define infrastructure in templates or code, then deploy it repeatably | Consistent, versioned, repeatable environments |

### Infrastructure as code: CloudFormation and CDK

**AWS CloudFormation** lets you describe resources in a **template** (JSON or YAML). CloudFormation creates them as a **stack**, in the right order, and can update or delete the whole stack together. There is no additional charge for CloudFormation itself when you use AWS resources; you pay for the resources it creates.

**AWS Cloud Development Kit (AWS CDK)** lets you define the same infrastructure using familiar programming languages such as TypeScript, Python, Java, C# or Go. CDK turns your code into CloudFormation templates and deploys them through CloudFormation.

Why IaC matters (and why the exam likes it):

- **Repeatable:** the same template builds dev, test and production identically.
- **Version-controlled:** infrastructure changes go through code review like application code.
- **Less human error:** no manual clicking in the console.
- **Fast recovery:** rebuild an environment from the template.

In integration projects, keeping every API gateway, queue and network setting in IaC pays off quickly. When an auditor asks "what changed in production last month?", the answer is the Git history, not someone's memory.

### Managed vs self-managed (a quick note)

You can also deploy by letting AWS manage more of the stack. For example, **AWS Elastic Beanstalk** deploys your code onto managed infrastructure, while **Amazon EC2** leaves the OS and runtime to you. Part 7 covers these compute options in detail.

---

## Connecting to AWS

How does your office or data center reach your resources in AWS?

| Option | How it works | Key traits |
|--------|--------------|-----------|
| **Public internet** | Access public endpoints over HTTPS | Simplest, no setup, but traffic travels over the internet |
| **AWS Site-to-Site VPN** | Encrypted **IPsec** tunnel between your network and your VPC, over the internet | Quick to set up, encrypted, performance depends on the internet |
| **AWS Client VPN** | Managed VPN for **individual users** (for example, remote employees) to reach AWS and on-premises networks | Per-user remote access |
| **AWS Direct Connect** | A **dedicated private network connection** from your premises to AWS | Consistent performance, low latency, high bandwidth, does not go over the public internet |

Things to remember about Direct Connect:

- It is a private connection, but traffic is **not encrypted by default**. You can add encryption with MACsec on supported connections or by running an IPsec VPN over Direct Connect.
- It involves a physical connection, so it takes longer to set up than a VPN.
- A common design is **Direct Connect as the primary link and Site-to-Site VPN as a backup**.

> **Exam tip:** "consistent network performance", "dedicated", "private connection that doesn't use the internet" → Direct Connect. "Quick, encrypted connection over the internet" → Site-to-Site VPN.

This pattern is very common in banking: redundant Direct Connect links carry production traffic between the core systems and AWS, with a VPN kept ready as the fallback.

---

## Practice questions

**1.** A company wants its application to keep running if a single data center fails. What is the simplest recommended approach?
- A. Deploy the application in one Availability Zone with larger instances
- B. Deploy the application across multiple Availability Zones in one Region
- C. Deploy the application to edge locations
- D. Use AWS CloudShell

**2.** A bank must keep customer data inside its home country because of local regulations. Which factor should drive its choice of AWS Region first?
- A. Cost
- B. Latency
- C. Compliance and data residency
- D. Number of edge locations

**3.** A company wants to run AWS services on premises in its own data center, using the same APIs and tools as in the AWS cloud. Which option fits?
- A. AWS Local Zones
- B. AWS Wavelength
- C. AWS Outposts
- D. Amazon CloudFront

**4.** A team wants to create identical development, test and production environments from a template and track changes in version control. Which service should it use?
- A. AWS CloudFormation
- B. AWS Management Console
- C. Amazon CloudWatch
- D. AWS Direct Connect

**5.** A company needs a private, dedicated connection with consistent performance between its data center and AWS that does not travel over the public internet. Which service fits?
- A. AWS Site-to-Site VPN
- B. AWS Client VPN
- C. AWS Direct Connect
- D. Amazon Route 53

**6.** A game studio needs ultra-low latency for players on 5G mobile networks. Which infrastructure option is designed for this?
- A. AWS Wavelength Zones
- B. AWS Outposts
- C. A second AWS Region
- D. Amazon S3 Glacier

<details>
<summary>Answers</summary>

1. **B.** Spreading across multiple AZs is the standard way to get high availability. Bigger instances in one AZ still share one failure domain.
2. **C.** Compliance and data residency rules can make a specific Region mandatory, before cost or latency are considered.
3. **C.** Outposts brings AWS infrastructure and services into your own facility. Local Zones are AWS-run sites near cities.
4. **A.** CloudFormation is infrastructure as code: templates, stacks and repeatable deployments. AWS CDK would also work, since it deploys through CloudFormation.
5. **C.** Direct Connect is a dedicated private connection. Site-to-Site VPN is encrypted but runs over the internet.
6. **A.** Wavelength Zones put AWS compute at the edge of 5G carrier networks.

</details>

---

## Key takeaways

- **Region** = isolated geographic area. **AZ** = one or more data centers; each Region has at least three.
- **Multi-AZ** for high availability, **multi-Region** for disaster recovery.
- **Edge locations** serve CloudFront, Route 53 and Global Accelerator close to users.
- **Local Zones** (near a city), **Wavelength** (5G), **Outposts** (your data center).
- Choose a Region by **compliance, latency, cost, and service availability**, with compliance first.
- Deploy with the **console, CLI, CloudShell, SDKs**, or as code with **CloudFormation** and **CDK**.
- Connect with **Site-to-Site VPN** (encrypted, over the internet), **Client VPN** (individual users) or **Direct Connect** (dedicated, private, consistent).

**Next up, Part 7:** compute and networking, covering EC2, Auto Scaling, load balancers, Lambda and containers, plus VPC, Route 53 and CloudFront.

## References

- [AWS Regions and Availability Zones (documentation)](https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions-availability-zones.html)
- [AWS Global Infrastructure: Regions and Availability Zones](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/)
- [What to consider when selecting a Region for your workloads (AWS Architecture Blog)](https://aws.amazon.com/blogs/architecture/what-to-consider-when-selecting-a-region-for-your-workloads/)
- [AWS Direct Connect and IPsec VPN (Hybrid Networking Lens)](https://docs.aws.amazon.com/wellarchitected/latest/hybrid-networking-lens/aws-direct-connect-and-ipsec-vpn.html)
