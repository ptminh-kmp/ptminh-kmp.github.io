---
title: "AWS Cloud Practitioner (CLF-C02) — Part 1: Exam Overview and a 4-Week Study Plan"
description: "What the CLF-C02 exam actually tests, how it is scored, and a practical 4-week plan to go from zero to exam-ready. The kickoff of a 10-part study series."
published: 2026-12-26
pubDate: 2026-12-26T09:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-01-exam-overview
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - study-plan
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 1
  total: 10
---

I work on enterprise integration projects for banks, and almost every architecture conversation now starts with "which parts go to AWS?". The **AWS Certified Cloud Practitioner** is the shortest path to speaking that language with confidence, whether you are a developer, a BA, a PM or someone in sales.

This series is my own study guide for the current exam version, **CLF-C02**. It follows the official exam guide domain by domain, explains each topic in plain words, and ends every part with a few practice questions I wrote myself.

---

## The exam at a glance

| Item | Detail |
|------|--------|
| Exam code | CLF-C02 |
| Questions | 65 total: 50 scored + 15 unscored (you can't tell which) |
| Question types | Multiple choice (1 correct) and multiple response (2+ correct) |
| Duration | 90 minutes |
| Passing score | 700 on a scale of 100–1,000 |
| Cost | 100 USD (check the official page for local taxes and currency) |
| Delivery | Pearson VUE test center or online proctored |

There is no penalty for guessing, so **never leave a question blank**.

The scoring is *compensatory*: you don't need to pass each domain, only the exam as a whole. A weak area can be covered by a strong one, but security and core services are too heavy to skip.

---

## The four domains

| # | Domain | Weight | What it really means |
|---|--------|--------|----------------------|
| 1 | Cloud Concepts | 24% | Why cloud, design principles, migration, cloud economics |
| 2 | Security and Compliance | 30% | Shared responsibility, IAM, governance, security services |
| 3 | Cloud Technology and Services | 34% | Global infrastructure, compute, storage, database, network, AI/ML, analytics |
| 4 | Billing, Pricing, and Support | 12% | Pricing models, cost tools, Support plans |

Two takeaways:

- **Domains 2 and 3 are 64% of the exam.** If you only have a weekend, spend it there.
- Domain 4 is small but full of "easy points" once you memorize the Support plans and cost tools.

---

## What the exam is (and is not)

Cloud Practitioner is a **breadth** exam. It asks *which service fits this need*, not *how to configure it*.

A typical question looks like:

> A company wants to run code in response to events without managing servers. Which service should it use?

You need to recognize **Lambda** here. You do **not** need to know Lambda's memory settings or how to write a handler.

So the skill to build is: *read a business need, map it to the right AWS service or concept*.

---

## The series roadmap

| Part | Topic | Exam domain |
|------|-------|-------------|
| 1 | Exam overview and study plan (this post) | — |
| 2 | What is cloud computing: benefits, service and deployment models | 1 |
| 3 | Well-Architected Framework, migration (CAF, 7 Rs) and cloud economics | 1 |
| 4 | Shared responsibility model, governance and compliance | 2 |
| 5 | IAM and security services | 2 |
| 6 | Global infrastructure and ways to deploy on AWS | 3 |
| 7 | Compute and networking | 3 |
| 8 | Storage and databases | 3 |
| 9 | AI/ML, analytics and other service categories | 3 |
| 10 | Billing, pricing and Support plans | 4 |

---

## A 4-week study plan

About 1 hour on weekdays, 2–3 hours on weekends.

**Week 1: Foundations (Parts 2–3)**
- Create an AWS account and turn on a **billing alarm / AWS Budgets** on day one.
- Learn the cloud vocabulary: elasticity, scalability, high availability, CapEx vs OpEx.

**Week 2: Security (Parts 4–5)**
- Draw the shared responsibility model from memory.
- In the console: create an IAM user, a group, attach a policy, enable MFA on the root user.

**Week 3: Core services (Parts 6–9)**
- Build a one-page cheat sheet: *need → service*.
- Hands-on: launch a free-tier EC2 instance, upload a file to S3, then delete both.

**Week 4: Billing and practice (Part 10)**
- Learn the Support plans table cold.
- Take the free official practice question set on **AWS Skill Builder**, review every wrong answer, then book the exam.

---

## Exam tips that actually help

1. **Read the last sentence first.** It tells you what is being asked ("most cost-effective", "least operational overhead").
2. **Watch the keywords.** "Serverless" points to Lambda/Fargate/DynamoDB. "Managed relational database" points to RDS/Aurora. "Global, low latency content" points to CloudFront.
3. **Eliminate first.** Usually two answers are clearly wrong. Pick between the other two.
4. **Flag and move on.** 90 minutes for 65 questions is about 80 seconds each. Don't get stuck.

---

## Practice questions

**1.** How many scored questions are on the CLF-C02 exam?
- A. 65
- B. 50
- C. 15
- D. 90

**2.** Which domain carries the highest weight?
- A. Cloud Concepts
- B. Security and Compliance
- C. Cloud Technology and Services
- D. Billing, Pricing, and Support

<details>
<summary>Answers</summary>

1. **B.** 65 questions in total, but 15 are unscored.
2. **C.** Cloud Technology and Services is 34%.

</details>

---

## Official resources

- [AWS Certified Cloud Practitioner page](https://aws.amazon.com/certification/certified-cloud-practitioner/)
- [CLF-C02 Exam Guide (PDF)](https://docs.aws.amazon.com/pdfs/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.pdf)

**Next up, Part 2:** what cloud computing really is, the six advantages AWS keeps repeating, and IaaS vs PaaS vs SaaS.
