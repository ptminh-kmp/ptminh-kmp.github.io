---
title: "AWS Cloud Practitioner (CLF-C02) — Part 7: Compute and Networking Services"
description: "EC2 instance families, Auto Scaling, load balancers, Lambda, containers, Beanstalk and Lightsail, plus VPC basics, Route 53, CloudFront, Global Accelerator and Transit Gateway, explained for the CLF-C02 exam."
published: 2026-12-26
pubDate: 2026-12-26T15:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-07-compute-networking
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - compute
  - networking
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 7
  total: 10
---

Part 6 showed where AWS runs and how you reach it. Now we enter Domain 3, **Cloud Technology and Services**, the biggest domain on the exam. This part covers the two building blocks every architecture starts with: **compute** (where your code runs) and **networking** (how traffic gets to it).

The exam does not ask you to configure these services. It asks you to **pick the right one** from a short description. So for each service, focus on "what problem does it solve" and "which keywords point to it".

---

## Compute options at a glance

AWS gives you a spectrum, from full control to fully managed:

| You want to... | Service | Model |
|----------------|---------|-------|
| Run a virtual server and manage the OS yourself | **Amazon EC2** | IaaS |
| Run containers and let AWS orchestrate them | **Amazon ECS** or **Amazon EKS** | Containers |
| Run containers without managing servers | **AWS Fargate** | Serverless containers |
| Run a function when an event happens, no servers at all | **AWS Lambda** | Serverless |
| Upload code and let AWS handle the platform | **AWS Elastic Beanstalk** | PaaS |
| Get a simple server or website with a predictable monthly price | **Amazon Lightsail** | Simplified VPS |

The further down the "serverless" path you go, the less you operate, and the more AWS takes on under the shared responsibility model.

---

## Amazon EC2

**Amazon Elastic Compute Cloud (EC2)** gives you resizable virtual servers called **instances**. You choose the CPU, memory, storage and networking, and you are responsible for the guest operating system, patching and the software on it.

Key pieces to recognize:

- **AMI (Amazon Machine Image):** the template an instance boots from (OS plus preinstalled software).
- **Instance type:** the size and hardware profile, for example `m7g.large`.
- **EBS volume:** network block storage attached to the instance (Part 8).
- **Security group:** a stateful virtual firewall around the instance (Part 5).
- **Key pair:** used to log in to Linux instances over SSH.

### Instance families

The first letter of an instance type tells you its family. You do not need to memorize generations, just the categories:

| Category | Example families | Good for |
|----------|------------------|----------|
| **General purpose** | M, T | Balanced workloads: web servers, small databases, dev/test. T is burstable. |
| **Compute optimized** | C | CPU-heavy work: batch processing, media transcoding, game servers |
| **Memory optimized** | R, X | Large in-memory datasets: in-memory databases, real-time analytics |
| **Accelerated computing** | P, G | GPUs and other accelerators: machine learning, graphics |
| **Storage optimized** | I, D | High, low-latency local disk I/O: large databases, data warehousing |
| **HPC optimized** | Hpc | Large-scale simulations and other high performance computing |

> **Exam tip:** "in-memory database" or "large cache" points to memory optimized. "High-performance processors" or "batch processing" points to compute optimized. "Sequential read/write to local storage" points to storage optimized.

### Purchase options (brief)

You can pay for the same instance in different ways: **On-Demand**, **Savings Plans**, **Reserved Instances**, **Spot Instances**, **Dedicated Hosts**, **Dedicated Instances** and **Capacity Reservations**. Part 10 covers when to use each. For now, remember that Spot is the cheapest but can be interrupted, and On-Demand has no commitment.

---

## Scaling and load balancing

### Amazon EC2 Auto Scaling

An **Auto Scaling group** keeps the right number of EC2 instances running:

- You set a **minimum**, **maximum** and **desired** capacity.
- It **replaces unhealthy instances** automatically.
- It **scales out and in** based on metrics (for example average CPU) or a schedule.

This is how you get **elasticity** and **high availability** with EC2, especially when the group spans several Availability Zones.

### Elastic Load Balancing (ELB)

A load balancer spreads incoming traffic across multiple targets (EC2 instances, containers, IP addresses, Lambda functions) and only sends traffic to healthy ones.

| Type | Works with | Pick it when the question mentions |
|------|-----------|-----------------------------------|
| **Application Load Balancer (ALB)** | HTTP, HTTPS, WebSocket | Routing by URL path or host name, microservices, web apps |
| **Network Load Balancer (NLB)** | TCP, UDP, TLS | Very high performance, millions of requests, static IP per AZ |
| **Gateway Load Balancer (GWLB)** | IP packets to virtual appliances | Third-party firewalls or inspection appliances |

There is also the older **Classic Load Balancer**. For new designs, the exam expects one of the three above.

Auto Scaling and ELB are almost always used together: ELB distributes traffic, Auto Scaling adjusts how many instances sit behind it.

---

## Serverless and containers

### AWS Lambda

**Lambda** runs your code in response to events, with no servers to provision or manage.

- Triggered by events: an object uploaded to S3, a message in a queue, an API call through Amazon API Gateway, a schedule, and many more.
- Scales automatically from zero to many concurrent executions.
- You pay for the number of requests and the compute time used, measured in milliseconds.
- Each invocation has a **maximum run time**. At the time of writing the Lambda quotas page lists 30 minutes for standard functions (older study material says 15). Either way, Lambda suits short, event-driven tasks rather than long-running servers.

> **Exam tip:** "run code without provisioning servers", "event-driven" and "pay only when code runs" all point to Lambda.

### Containers: ECS, EKS, Fargate and ECR

| Service | What it is |
|---------|-----------|
| **Amazon ECS** (Elastic Container Service) | AWS's own container orchestration service |
| **Amazon EKS** (Elastic Kubernetes Service) | Managed **Kubernetes** |
| **AWS Fargate** | Serverless compute engine for containers. Works with ECS and EKS, so you do not manage EC2 instances for your containers |
| **Amazon ECR** (Elastic Container Registry) | Stores your container images |

A common confusion: ECS and EKS **orchestrate** containers. Fargate (or EC2) is **where they run**. If a question says "Kubernetes", the answer is EKS. If it says "containers without managing servers", the answer includes Fargate.

### AWS Elastic Beanstalk

You upload your application code (Java, .NET, Node.js, Python, PHP, Go, Ruby, Docker and others), and Beanstalk provisions and manages the EC2 instances, load balancer, Auto Scaling and monitoring for you. You keep full access to the underlying resources if you need it. This is the classic **PaaS** answer.

### Amazon Lightsail

Lightsail bundles a virtual server, storage, data transfer and a static IP into **simple plans with a predictable monthly price**. It is aimed at users who want a quick website, blog or small app without learning the full EC2 and VPC stack.

> **Exam tip:** "a developer with little cloud experience wants a low, predictable monthly cost for a simple website" points to Lightsail, not EC2.

---

## Networking basics: Amazon VPC

A **Virtual Private Cloud (VPC)** is your own logically isolated network inside an AWS Region. You choose its IP address range and divide it into subnets.

| Component | What it does |
|-----------|-------------|
| **Subnet** | A range of IP addresses inside one Availability Zone |
| **Public subnet** | A subnet whose route table sends internet traffic to an internet gateway |
| **Private subnet** | A subnet with no direct route to the internet (databases, app servers) |
| **Internet gateway (IGW)** | Allows communication between the VPC and the internet |
| **NAT gateway** | Lets instances in a private subnet reach out to the internet (for updates) while blocking connections started from the internet |
| **Route table** | Rules that decide where network traffic goes |
| **Security group** | Stateful firewall at the instance or network interface level |
| **Network ACL** | Stateless firewall at the subnet level |
| **VPC endpoint** | Private connection from your VPC to supported AWS services without going over the internet |
| **VPC peering** | Private connection between two VPCs |

A typical three-tier design puts the load balancer in public subnets, and the application servers and database in private subnets across at least two AZs.

In banking integration work, almost everything lives in private subnets. Outbound calls go through NAT gateways or VPC endpoints, and the link back to the on-premises core goes over Direct Connect or VPN (Part 6). The public internet only ever touches the load balancer or the CDN.

### AWS Transit Gateway

When you have many VPCs and on-premises networks, connecting each pair with peering becomes a mess. **Transit Gateway** acts as a central **hub** that all VPCs and on-premises connections attach to, simplifying a mesh into a hub-and-spoke design.

> **Exam tip:** "connect hundreds of VPCs and on-premises networks through a central hub" points to Transit Gateway.

---

## Edge and global networking

### Amazon Route 53

Route 53 is AWS's highly available **DNS** service. It can:

- Register domain names.
- Translate names like `example.com` into IP addresses.
- Run **health checks** and route traffic using routing policies such as simple, weighted, latency-based, failover, geolocation and geoproximity.

> **Exam tip:** "route users to the Region with the lowest latency" or "fail over to a backup site when the primary is unhealthy" both point to Route 53 routing policies.

### Amazon CloudFront

CloudFront is a **content delivery network (CDN)**. It caches content at **edge locations** close to users, so websites, videos, APIs and downloads load faster. It also integrates with AWS WAF and AWS Shield for protection at the edge.

### AWS Global Accelerator

Global Accelerator gives your application **static IP addresses** that act as a fixed entry point, then routes user traffic over the **AWS global network** to the closest healthy endpoint in one or more Regions.

### CloudFront vs Global Accelerator

Both use the AWS edge network, so they are easy to mix up:

| | CloudFront | Global Accelerator |
|--|-----------|--------------------|
| Main job | **Cache** content close to users | **Route** traffic over the AWS network to the best endpoint |
| Caching | Yes | No |
| Typical use | Websites, static assets, video, APIs | Non-HTTP traffic (TCP/UDP), gaming, apps needing static IPs and fast Regional failover |
| Entry point | Domain name of the distribution | Static anycast IP addresses |

---

## Practice questions

**1.** A company needs to run a large in-memory database on Amazon EC2. Which instance category is the best fit?
- A. Compute optimized
- B. Memory optimized
- C. Storage optimized
- D. Accelerated computing

**2.** A team wants to run Kubernetes on AWS without managing the Kubernetes control plane. Which service should they use?
- A. Amazon ECS
- B. Amazon EKS
- C. AWS Elastic Beanstalk
- D. Amazon Lightsail

**3.** A web application must route requests to different services based on the URL path, for example `/payments` and `/accounts`. Which load balancer fits?
- A. Network Load Balancer
- B. Gateway Load Balancer
- C. Application Load Balancer
- D. Amazon Route 53

**4.** Instances in a private subnet need to download software updates from the internet, but must not accept connections started from the internet. What should be added?
- A. An internet gateway attached directly to the private subnet
- B. A NAT gateway
- C. AWS Global Accelerator
- D. Amazon CloudFront

**5.** A company wants a function to run every time a file is uploaded to an S3 bucket, and wants to pay only when the code runs. Which service fits?
- A. Amazon EC2 with Auto Scaling
- B. AWS Lambda
- C. Amazon ECS on EC2
- D. Amazon Lightsail

**6.** A global multiplayer game uses UDP and needs fixed IP addresses for its clients, with traffic carried over the AWS network to the nearest healthy Region. Which service fits best?
- A. Amazon CloudFront
- B. AWS Transit Gateway
- C. AWS Global Accelerator
- D. Amazon Route 53 simple routing

<details>
<summary>Answers</summary>

1. **B.** Memory optimized instances (R, X families) are built for large in-memory datasets.
2. **B.** EKS is managed Kubernetes. ECS is AWS's own orchestrator, not Kubernetes.
3. **C.** ALB works at the HTTP level and supports path-based and host-based routing.
4. **B.** A NAT gateway allows outbound-initiated traffic only. An internet gateway route would make the subnet public.
5. **B.** Lambda is event-driven and billed per request and execution time.
6. **C.** Global Accelerator provides static IPs and supports TCP/UDP. CloudFront is a cache for content, and Transit Gateway connects networks.

</details>

---

## Key takeaways

- **EC2** = virtual servers you manage. Know the instance categories and their keywords.
- **Auto Scaling** adjusts capacity and replaces unhealthy instances. **ELB** spreads traffic: ALB for HTTP, NLB for TCP/UDP performance, GWLB for appliances.
- **Lambda** = event-driven functions with a capped run time per invocation. **Fargate** = serverless containers. **EKS** = Kubernetes. **Beanstalk** = PaaS. **Lightsail** = simple, predictable pricing.
- **VPC**: public subnets route to an internet gateway, private subnets use a NAT gateway for outbound traffic. **Transit Gateway** is the hub for many networks.
- **Route 53** = DNS and routing policies. **CloudFront** = caching CDN. **Global Accelerator** = static IPs and routing over the AWS network.

**Next up, Part 8:** storage and databases, from S3 storage classes and EBS to RDS, Aurora and DynamoDB.

## References

- [Amazon EC2 instance types (AWS)](https://aws.amazon.com/ec2/instance-types/)
- [How Elastic Load Balancing works (AWS documentation)](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html)
- [Lambda quotas (AWS documentation)](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html)
- [How AWS Global Accelerator works (AWS documentation)](https://docs.aws.amazon.com/global-accelerator/latest/dg/introduction-how-it-works.html)
