---
title: "AWS Cloud Practitioner (CLF-C02) — Part 10: Billing, Pricing and Support"
description: "On-Demand vs Savings Plans vs Reserved Instances vs Spot, the new Free Tier, Cost Explorer vs Budgets vs Pricing Calculator, consolidated billing, the current AWS Support plans and where to get help, explained for the CLF-C02 exam."
published: 2026-12-26
pubDate: 2026-12-26T18:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-10-billing-pricing-support
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - billing
  - cost-optimization
  - aws-support
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 10
  total: 10
---

The last part of the series covers Domain 4, **Billing, Pricing, and Support** (12% of the exam). It is the smallest domain, but the questions are very predictable. If you can tell the pricing models apart, know which cost tool does what, and remember the Support plans, these are easy points.

---

## How AWS pricing works

Three ideas sit under almost every pricing question:

- **Pay as you go.** No upfront commitment for most services. You pay for what you use.
- **Save when you commit.** Commit to a steady amount of usage for 1 or 3 years and the unit price drops.
- **Pay less per unit as you use more.** Some services, such as S3 storage, have tiered pricing.

You typically pay for three things: **compute**, **storage** and **outbound data transfer**. Data coming *into* AWS from the internet is generally free. Data going *out* to the internet is charged.

---

## EC2 purchase options

Part 7 introduced these briefly. Here is the full comparison.

| Option | How it works | Discount vs On-Demand | Best for |
|--------|--------------|-----------------------|----------|
| **On-Demand** | Pay by the second or hour, no commitment | None (baseline) | Short-term, unpredictable workloads, testing |
| **Savings Plans** | Commit to a fixed **$/hour spend** for 1 or 3 years | Up to 72% | Steady usage where you want flexibility |
| **Reserved Instances (RIs)** | Commit to a specific instance configuration for 1 or 3 years | Significant, similar idea to Savings Plans | Steady, predictable workloads (older model) |
| **Spot Instances** | Use spare EC2 capacity; AWS can reclaim it with a **two-minute** warning | Up to 90% | Fault-tolerant, flexible jobs: batch, CI, big data |
| **Dedicated Hosts** | A whole physical server for you | Not a discount option | **Server-bound software licenses (BYOL)**, compliance |
| **Dedicated Instances** | Instances on hardware dedicated to your account, without host-level control | Not a discount option | Isolation requirements without managing hosts |
| **On-Demand Capacity Reservations** | Reserve capacity in a specific AZ, billed at On-Demand rates | None by itself, combine with Savings Plans | Guaranteed capacity for critical events or DR |

### Savings Plans in more detail

| Type | Flexibility | Discount |
|------|-------------|----------|
| **Compute Savings Plans** | Any instance family, size, Region, OS or tenancy. Also applies to AWS Fargate and AWS Lambda | Up to 66% |
| **EC2 Instance Savings Plans** | Locked to one instance family in one Region | Up to 72% |

AWS now generally recommends Savings Plans over Reserved Instances for new commitments. RIs still appear on the exam, so know their vocabulary:

- **Terms:** 1 year or 3 years. Longer term = bigger discount.
- **Payment:** All Upfront, Partial Upfront or No Upfront. More upfront = bigger discount.
- **Standard vs Convertible:** Convertible RIs let you change instance attributes, in exchange for a smaller discount.

### Picking the option in a question

| The question says... | Answer |
|----------------------|--------|
| "Runs 24/7 for the next 3 years" | Savings Plans or Reserved Instances |
| "Can be interrupted", "flexible start and end time", "cheapest" | Spot |
| "Short-term", "unpredictable", "cannot be interrupted" | On-Demand |
| "Existing per-socket or per-core software license" | Dedicated Hosts |
| "Must guarantee capacity in one AZ" | Capacity Reservations |

In banking projects, the core integration layer runs all day, every day, so it is a natural fit for Savings Plans. Nightly batch reconciliation that can retry is a good candidate for Spot. Nobody puts the payment API on Spot.

---

## AWS Free Tier

The Free Tier changed in July 2025, and older study material still describes the previous model.

**Current model for new accounts:**

- **Credits:** USD 100 when you sign up, plus up to USD 100 more for completing getting-started activities.
- **Free plan:** for experimenting at no cost. It lasts up to six months or until the credits run out, whichever comes first. You cannot be charged beyond your credits, and only a subset of services is available.
- **Paid plan:** full access to AWS. Usage beyond your credits is charged at normal pay-as-you-go prices. You can upgrade from free to paid at any time, but not the other way.
- **Always free:** more than 30 services have monthly free usage that does not expire.

> **Exam tip:** older questions describe three types of free offers: "always free", "12 months free" and "short-term trials". If you see those terms, that is the model that applied to accounts created before the July 2025 change. Either way, the lesson is the same: free usage has limits, and you should set up a budget alert.

---

## Cost management tools

This table answers most Domain 4 questions. The key is **before vs after** you spend.

| Tool | When | What it does | Question keywords |
|------|------|--------------|-------------------|
| **AWS Pricing Calculator** | **Before** you deploy | Estimate the cost of an architecture you have not built yet | "Estimate the monthly cost of a planned workload" |
| **AWS Billing and Cost Management console** | Now | See your bill, payment methods, invoices, credits | "View the current bill" |
| **AWS Cost Explorer** | **After**, looking back and forecasting | Visualize and analyze past costs and usage, with forecasts | "Analyze spending trends", "which service costs the most" |
| **AWS Budgets** | Ongoing | Set a cost or usage threshold and get **alerts** when actual or forecasted spend exceeds it | "Notify when spend exceeds $X" |
| **AWS Cost Anomaly Detection** | Ongoing | Uses machine learning to spot unusual spend and alert you | "Detect unexpected spikes in cost" |
| **AWS Cost and Usage Report (CUR)** | After | The **most detailed** cost and usage data, delivered to S3 | "Most granular", "line-item detail", "analyze with Athena" |

Notes:

- The CUR is now delivered through **AWS Data Exports**, and **CUR 2.0** is the recommended format. Exam questions just call it the Cost and Usage Report.
- **Cost Explorer vs Budgets:** Cost Explorer is for *looking*. Budgets is for *alerting*.
- **Pricing Calculator vs Cost Explorer:** Pricing Calculator estimates the future of something that does not exist yet. Cost Explorer analyzes what you already spent.

### Cost allocation tags

Tags are key-value labels on resources, for example `CostCenter=Payments`. After you **activate** them as cost allocation tags in the Billing console, they show up in Cost Explorer and the CUR so you can split the bill by team, project or environment. There are AWS-generated tags and user-defined tags.

In a bank with many business units on a shared AWS estate, tagging is what lets finance charge each unit for its own usage.

### Consolidated billing with AWS Organizations

When accounts are grouped in **AWS Organizations** (Part 4), the management account gets **consolidated billing**:

- **One bill** for all accounts in the organization.
- **Easy tracking** of each account's charges.
- **Combined usage**, so volume pricing tiers, Reserved Instance discounts and Savings Plans are shared across accounts.
- **No extra cost.**

> **Exam tip:** "a company with many AWS accounts wants one bill and volume discounts" → AWS Organizations with consolidated billing.

---

## AWS Support plans

AWS reorganized its Support plans at the end of 2025. Here is the current lineup, from the official plan comparison page:

| | **Basic** | **Business Support+** | **Enterprise Support** | **Unified Operations** |
|---|---|---|---|---|
| Price | Included for everyone | Greater of USD 29/month per account or a tiered % of AWS spend | Greater of USD 5,000/month or a tiered % | Greater of USD 50,000/month or a tiered % |
| Technical support cases | No (account and billing only) | 24/7 phone, web and chat, unlimited cases | Same as Business Support+ | Same as Business Support+ |
| Fastest response (critical system down) | n/a | Under 30 minutes | Under 15 minutes | Under 5 minutes |
| Trusted Advisor | Core checks | Full set of checks | Full set plus Trusted Advisor Priority | Full set plus Trusted Advisor Priority |
| Technical Account Manager (TAM) | No | No | **Designated TAM** | **Designated TAM** and a team of experts |

What to remember:

- **Basic** gives 24/7 customer service for account and billing questions, documentation, AWS re:Post, the AWS Health Dashboard and core Trusted Advisor checks. **No technical support cases.**
- **Business Support+** is what AWS calls the minimum recommended plan for production workloads.
- **Designated TAM** = Enterprise Support or higher. Enterprise Support also includes AWS Security Incident Response.
- **Unified Operations** is for the most mission-critical workloads, with the fastest response.

> **Older plan names:** Developer, Business and Enterprise On-Ramp are being discontinued on January 1, 2027. Developer and Business customers can move to Business Support+, and Enterprise On-Ramp customers are being moved to Enterprise Support. Many practice questions were written before this change. If you see the old names, the logic still holds: the cheapest paid plan was for testing and development, Business was the entry plan for production with 24/7 phone and chat, Enterprise On-Ramp had a pool of TAMs, and Enterprise had a designated TAM.

Prices and plan details change. Check the [AWS Support plan comparison](https://aws.amazon.com/premiumsupport/plans/) before you sit the exam.

---

## AWS Trusted Advisor

Trusted Advisor inspects your account and recommends improvements in six categories:

| Category | Example check |
|----------|---------------|
| **Cost optimization** | Idle or underused resources |
| **Performance** | Over-utilized instances |
| **Security** | Open security group ports, MFA on the root user |
| **Fault tolerance** | Resources in a single AZ, missing backups |
| **Service limits** | Usage close to a service quota |
| **Operational excellence** | Operational best practices |

Basic Support gets all service limit checks plus a selected set of security and fault tolerance checks. Paid plans get the full set.

---

## Other places to get help

| Resource | What it is |
|----------|------------|
| **AWS Health Dashboard** | Service health in general, plus events that affect **your** account and resources, such as scheduled maintenance |
| **AWS re:Post** | Community Q&A site run by AWS, with answers from the community and AWS experts |
| **AWS Knowledge Center** | AWS-written articles answering the most common customer questions |
| **AWS Marketplace** | Digital catalog to find, buy and deploy third-party software, data and services, billed through your AWS bill |
| **AWS Partner Network (APN)** | Global community of consulting and technology partners that help customers build on AWS |
| **AWS Professional Services** | AWS's own team of experts who work with customers on large projects, often alongside partners |
| **AWS documentation and whitepapers** | The official source for service details and best practices |

> AWS IQ, a marketplace for hiring certified freelancers, was shut down in 2026. If an older practice question offers it, the idea it tested was "find an AWS-certified expert for a short project". Today that points to the AWS Partner Network.

---

## Practice questions

**1.** A company runs a steady workload on EC2 around the clock and expects to keep it for three years. It may change instance families and Regions over time. Which option gives the biggest discount while keeping that flexibility?
- A. On-Demand Instances
- B. Compute Savings Plans
- C. Spot Instances
- D. Dedicated Hosts

**2.** A team wants to receive an email when its forecasted monthly AWS spend goes above USD 1,000. Which service should it use?
- A. AWS Cost Explorer
- B. AWS Pricing Calculator
- C. AWS Budgets
- D. AWS Cost and Usage Report

**3.** A solutions architect must estimate the monthly cost of a new architecture before anything is deployed. Which tool should they use?
- A. AWS Pricing Calculator
- B. AWS Cost Explorer
- C. AWS Trusted Advisor
- D. AWS Billing and Cost Management console

**4.** A company wants a designated Technical Account Manager at the lowest-cost Support plan that offers one. Which plan should it choose?
- A. Basic
- B. Business Support+
- C. Enterprise Support
- D. Unified Operations

**5.** A financial services company has 40 AWS accounts and wants one bill and shared volume discounts. What should it use?
- A. Cost allocation tags
- B. AWS Organizations with consolidated billing
- C. AWS Marketplace
- D. Separate Budgets in each account

**6.** A data processing job can be stopped and restarted at any time and should run at the lowest possible cost. Which EC2 option fits best?
- A. Reserved Instances
- B. On-Demand Instances
- C. Spot Instances
- D. Dedicated Instances

<details>
<summary>Answers</summary>

1. **B.** Compute Savings Plans give a large discount for a 1 or 3 year spend commitment and apply across instance families and Regions. EC2 Instance Savings Plans would lock the family and Region.
2. **C.** Budgets sends alerts on actual or forecasted spend. Cost Explorer analyzes, it does not alert.
3. **A.** The Pricing Calculator estimates costs before you deploy. Cost Explorer only shows what you already spent.
4. **C.** Enterprise Support is the lowest plan with a designated TAM. Business Support+ has no TAM, and Unified Operations costs more.
5. **B.** Consolidated billing in AWS Organizations gives one bill and combines usage for volume pricing.
6. **C.** Spot is the cheapest option and suits interruptible work.

</details>

---

## Key takeaways

- **On-Demand** = flexible, no commitment. **Savings Plans / RIs** = commit for 1 or 3 years. **Spot** = cheapest, can be interrupted. **Dedicated Hosts** = server-bound licenses.
- The **Free Tier** now gives new accounts credits plus a free plan of up to six months, alongside always-free offers.
- **Pricing Calculator** = before. **Cost Explorer** = analyze. **Budgets** = alert. **CUR** = most detailed.
- **Cost allocation tags** split costs, **consolidated billing** combines them.
- Support: **Basic** has no technical cases, **Business Support+** is the production entry plan, a **designated TAM** starts at **Enterprise Support**.
- **Trusted Advisor** = recommendations in six categories. **Health Dashboard** = events affecting your account.

That closes the series. Over ten parts we covered all four exam domains: cloud concepts, security and compliance, technology and services, and billing and support. My advice for the last week: redo the practice questions from every part, take the official practice question set on AWS Skill Builder, and revisit whichever domain feels weakest. Good luck on exam day.

## References

- [AWS Support plan comparison](https://aws.amazon.com/premiumsupport/plans/)
- [AWS Support plans and end of support for Developer, Business and Enterprise On-Ramp](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html)
- [Choosing a purchasing option for Amazon EC2 (AWS Decision Guides)](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/ec2-purchasing-options-aws-how-to-choose.html)
- [AWS Free Tier FAQs](https://aws.amazon.com/free/free-tier-faqs/)
