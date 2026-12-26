---
title: "AWS Cloud Practitioner (CLF-C02) — Part 2: What Is Cloud Computing? Benefits, Service and Deployment Models"
description: "From racking servers to renting them by the second: the six advantages of cloud, IaaS vs PaaS vs SaaS, and cloud vs hybrid vs on-premises, explained for the CLF-C02 exam."
published: 2026-12-26
pubDate: 2026-12-26T10:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-02-cloud-computing-basics
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - cloud-concepts
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 2
  total: 10
---

Part 1 covered the exam itself. Now we start Domain 1, **Cloud Concepts** (24% of the exam), with the question everything else builds on: what is cloud computing, and why do companies move to it?

---

## Life before the cloud

Picture a bank launching a new mobile app the traditional way:

1. Estimate peak traffic for the next 3–5 years.
2. Buy servers, storage and network gear sized for that peak.
3. Wait weeks for delivery, then rack, cable, power and cool everything in a data center.
4. Hire people to patch, monitor and replace hardware.

The problems are obvious:

- **Big upfront cost (CapEx)** before a single customer arrives.
- **Guessing capacity.** Guess too low and the app falls over on launch day. Guess too high and expensive servers sit idle.
- **Slow.** Every new environment means another purchase cycle.
- **Undifferentiated heavy lifting.** Racking servers does not make your app better.

---

## So what is cloud computing?

AWS defines cloud computing as **the on-demand delivery of IT resources over the internet with pay-as-you-go pricing**.

Instead of owning hardware, you rent compute, storage, databases and more from a provider, start them in minutes, and pay only for what you use.

The widely used NIST definition adds five characteristics. They are useful for spotting "is this cloud?" questions:

| Characteristic | Meaning |
|----------------|---------|
| On-demand self-service | You provision resources yourself, no human ticket needed |
| Broad network access | Available over the network from many kinds of devices |
| Resource pooling | The provider serves many customers from shared, physically pooled hardware |
| Rapid elasticity | Scale out and in quickly, often automatically |
| Measured service | Usage is metered, and you pay for what you consume |

---

## The six advantages of cloud computing

These come straight from AWS's own material and show up on the exam almost word for word. Memorize them.

| # | Advantage | In plain words |
|---|-----------|----------------|
| 1 | **Trade fixed expense for variable expense** | Pay for usage instead of buying data centers upfront (CapEx → OpEx) |
| 2 | **Benefit from massive economies of scale** | AWS buys at huge volume, so per-unit prices are lower than you could get alone |
| 3 | **Stop guessing capacity** | Scale up or down to match real demand |
| 4 | **Increase speed and agility** | New resources in minutes, so experiments are cheap and fast |
| 5 | **Stop spending money running and maintaining data centers** | Focus on your customers, not on racking and cooling |
| 6 | **Go global in minutes** | Deploy in multiple Regions around the world with a few clicks |

> **Exam tip:** a question that says "the company wants to avoid large upfront investment" maps to advantage 1. "Avoid over-provisioning" maps to advantage 3.

---

## Vocabulary the exam loves

- **Scalability:** the ability to handle more load by adding resources.
  - *Vertical* (scale up): a bigger instance.
  - *Horizontal* (scale out): more instances.
- **Elasticity:** scaling *automatically* up **and down** with demand, so you never pay for idle capacity.
- **High availability:** the system keeps running when a component fails, usually by spreading across multiple Availability Zones.
- **Fault tolerance:** the system keeps working with no interruption even when components fail.
- **Agility:** how fast you can try, fail and ship.

Scalability and elasticity are easy to confuse. Elasticity is the *automatic, both-directions* version.

---

## Cloud service models: IaaS, PaaS, SaaS

The models differ by **how much the provider manages for you**.

```
              On-premises   IaaS        PaaS        SaaS
Application   You           You         You         Provider
Data          You           You         You         Provider*
Runtime       You           You         Provider    Provider
OS            You           You         Provider    Provider
Virtualization You          Provider    Provider    Provider
Servers       You           Provider    Provider    Provider
Storage       You           Provider    Provider    Provider
Networking    You           Provider    Provider    Provider

* You are still responsible for who can access your data.
```

| Model | You manage | Example | Everyday example |
|-------|-----------|-------------|------------------|
| **IaaS** (Infrastructure as a Service) | OS, runtime, app, data | Amazon EC2 | Renting an empty apartment |
| **PaaS** (Platform as a Service) | App and data | AWS Elastic Beanstalk | A furnished apartment |
| **SaaS** (Software as a Service) | Just how you use it and who has access | Ready-made apps such as Salesforce or Microsoft 365 | A hotel room |

The more you go to the right, the less control you have, and the less you have to operate.

---

## Cloud deployment models

| Model | Where it runs | When companies choose it |
|-------|---------------|--------------------------|
| **Cloud** (cloud-native) | Everything on a public cloud like AWS | New apps, startups, full migrations |
| **Hybrid** | Some on-premises, some in the cloud, connected | Banks and enterprises with legacy core systems or data residency rules |
| **On-premises** (private cloud) | Your own data center, using virtualization and automation | Strict control requirements; sometimes with AWS Outposts |

In my banking projects, **hybrid** is the norm: the core banking system stays on-premises for years, while new digital channels and integration layers move to AWS and talk to the core through private connections such as AWS Direct Connect or a VPN.

---

## Practice questions

**1.** Which of the following is one of the six advantages of cloud computing?
- A. Trade variable expense for fixed expense
- B. Stop guessing capacity
- C. Run all workloads on dedicated hardware
- D. Increase upfront capital investment

**2.** A company wants its fleet of servers to grow during the day and shrink at night automatically. Which cloud concept is this?
- A. Fault tolerance
- B. Vertical scaling
- C. Elasticity
- D. Economies of scale

**3.** A team wants to deploy a web application by uploading code, without managing the underlying servers or OS. Which service model fits best?
- A. IaaS
- B. PaaS
- C. SaaS
- D. On-premises

**4.** A bank keeps its core system in its own data center and runs new mobile services on AWS, connected over a private link. Which deployment model is this?
- A. Cloud
- B. Hybrid
- C. On-premises
- D. Multi-tenant SaaS

<details>
<summary>Answers</summary>

1. **B.** A is reversed. The real advantage is trading *fixed* for *variable* expense.
2. **C.** Elasticity means scaling automatically both up and down with demand.
3. **B.** PaaS, for example Elastic Beanstalk, lets you focus on code.
4. **B.** Part on-premises, part cloud, connected together.

</details>

---

## Key takeaways

- Cloud = on-demand IT resources over the internet, **pay-as-you-go**.
- Know the **six advantages** by heart.
- **Elasticity** is automatic scaling in both directions.
- IaaS → PaaS → SaaS: you manage less at each step.
- Cloud, hybrid, on-premises: hybrid is very common in regulated industries.

**Next up, Part 3:** the AWS Well-Architected Framework, migration strategies (the Cloud Adoption Framework and the 7 Rs) and cloud economics.

## References

- [Overview of Amazon Web Services: Six advantages of cloud computing](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html)
- [What is cloud computing? (AWS)](https://aws.amazon.com/what-is-cloud-computing/)
- [CLF-C02 Exam Guide (PDF)](https://docs.aws.amazon.com/pdfs/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.pdf)
