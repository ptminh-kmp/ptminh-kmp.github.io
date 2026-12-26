---
title: "AWS CLF-C02 Part 8: Storage and Databases"
description: "S3 storage classes, EBS, EFS, FSx and AWS Backup, plus RDS, Aurora, DynamoDB, ElastiCache, Redshift and DMS, explained for the CLF-C02 exam."
published: 2027-01-09T01:00:00.000Z
draft: true
pubDate: 2027-01-09T01:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-08-storage-databases
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - storage
  - databases
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 8
  total: 10
---

Part 7 covered where code runs and how traffic reaches it. This part covers where the **data** lives. Storage and database questions are some of the most predictable on the exam: a short scenario, four services, and one keyword that gives the answer away. Learn the keywords and these become free points.

---

## Three kinds of storage

Before looking at services, know the three storage types. Most questions hinge on this.

| Type | How data is organized | Typical use | AWS service |
|------|----------------------|-------------|-------------|
| **Object** | Whole files (objects) with metadata, accessed over HTTP by key | Backups, data lakes, media, static websites | **Amazon S3** |
| **Block** | Raw blocks, formatted with a file system by the OS | Boot disks and databases on EC2 | **Amazon EBS**, instance store |
| **File** | Shared folders and files, accessed over NFS or SMB | Shared content for many servers | **Amazon EFS**, **Amazon FSx** |

---

## Amazon S3

**Amazon Simple Storage Service (S3)** is object storage with virtually unlimited capacity.

- Data is stored as **objects** inside **buckets**. A bucket lives in one Region you choose.
- A single object can be up to **50 TB** (raised from 5 TB in December 2025; older study material still says 5 TB).
- S3 is designed for **99.999999999% (11 nines) durability**.
- New objects are **encrypted by default** with server-side encryption (SSE-S3). You can choose AWS KMS keys instead.
- **S3 Block Public Access** helps stop buckets from being exposed by mistake.
- Other features to recognize: **versioning** (keep every version of an object), **replication** to another bucket in the same or a different Region, and **static website hosting**.

### S3 storage classes

Each class trades storage price against access speed, retrieval fees and resilience. Pick by "how often do I read this, and how fast do I need it back?"

| Storage class | Best for | Notes |
|---------------|----------|-------|
| **S3 Standard** | Frequently accessed data | Default class, millisecond access, no retrieval fee |
| **S3 Intelligent-Tiering** | Unknown or changing access patterns | Moves objects between tiers automatically. Small per-object monitoring fee, no retrieval fees |
| **S3 Standard-IA** | Infrequent access, but fast when needed | Millisecond access, retrieval fee, 30-day minimum |
| **S3 One Zone-IA** | Infrequent, re-creatable data | Stored in **one AZ** only, cheaper, lost if that AZ is lost |
| **S3 Express One Zone** | Very low latency, high request rates | Single-digit millisecond access in one AZ you choose |
| **S3 Glacier Instant Retrieval** | Archive data that still needs millisecond access | For example, read once a quarter. 90-day minimum |
| **S3 Glacier Flexible Retrieval** | Archives read rarely, retrieval in minutes to hours | Must restore before reading. 90-day minimum |
| **S3 Glacier Deep Archive** | Long-term retention, lowest cost | Retrieval in hours. 180-day minimum |

All of these except the One Zone classes store data across at least three AZs.

> **Exam tip:** "unknown access pattern" points to Intelligent-Tiering. "Lowest cost, retrieval within 12 hours is fine, kept for 7 to 10 years for compliance" points to Glacier Deep Archive. "Easily reproduced data, cheapest infrequent access" points to One Zone-IA.

### Lifecycle rules

**S3 Lifecycle** rules automate moving and deleting objects as they age. For example:

1. Day 0: upload to S3 Standard.
2. After 30 days: transition to Standard-IA.
3. After 90 days: transition to Glacier Flexible Retrieval.
4. After 7 years: expire (delete).

In banking, this pattern fits statements, transaction logs and audit evidence well: hot for a few weeks, rarely touched after, but kept for years because regulators require it.

---

## Block and file storage

### Amazon EBS

**Amazon Elastic Block Store (EBS)** provides network-attached block volumes for EC2.

- A volume lives in **one Availability Zone** and attaches to instances in that AZ, normally one instance at a time.
- Data **persists** independently of the instance's life.
- You choose SSD-backed types (general purpose or high-IOPS) or HDD-backed types (throughput or cold).
- **EBS snapshots** are incremental, point-in-time backups. You can copy a snapshot to another Region and create new volumes from it.

### EC2 instance store

Some instance types come with disks **physically attached to the host**. They are very fast but **temporary**: data is lost when the instance stops or terminates. Good for caches, buffers and scratch data only.

### Amazon EFS

**Amazon Elastic File System (EFS)** is a fully managed **NFS file system for Linux** that many instances, containers and Lambda functions can mount at the same time.

- Grows and shrinks automatically as you add and remove files. No capacity planning.
- **Regional** file systems store data across multiple AZs. **One Zone** file systems are cheaper but live in one AZ.
- Storage classes: **Standard**, **Infrequent Access** and **Archive**, with lifecycle management to move cold files automatically.

### Amazon FSx

**Amazon FSx** gives you fully managed file systems built on popular commercial and open-source technologies:

| FSx option | Recognize it by |
|------------|-----------------|
| **FSx for Windows File Server** | Windows workloads, **SMB**, Active Directory integration |
| **FSx for Lustre** | High performance computing, machine learning, fast parallel file system, links to S3 |
| **FSx for NetApp ONTAP** | Moving NetApp or NAS workloads, multi-protocol (NFS, SMB, iSCSI) |
| **FSx for OpenZFS** | Moving ZFS or Linux file servers, low-latency NFS |

> **Exam tip:** "shared file storage for Linux" points to EFS. "Shared file storage for Windows with Active Directory" points to FSx for Windows File Server. "HPC" points to FSx for Lustre.

---

## Hybrid storage and backup

### AWS Storage Gateway

**Storage Gateway** is a **hybrid** service that gives on-premises applications access to cloud storage, with local caching for low latency. It runs as a VM or hardware appliance in your data center.

| Gateway type | What on-premises sees | Where data goes |
|--------------|----------------------|-----------------|
| **S3 File Gateway** | NFS or SMB file shares | Objects in Amazon S3 |
| **Volume Gateway** | iSCSI block volumes | Amazon S3, with EBS snapshots for backup |
| **Tape Gateway** | A virtual tape library for existing backup software | Virtual tapes in S3, archived to S3 Glacier classes |

There is also Amazon FSx File Gateway, but AWS stopped offering it to new customers in October 2024.

> **Exam tip:** "replace physical backup tapes without changing backup software" points to Tape Gateway. "On-premises apps need access to S3 as a file share" points to S3 File Gateway.

### AWS Backup

**AWS Backup** lets you **centrally manage and automate backups** across many AWS services, such as EBS, EC2, RDS, Aurora, DynamoDB, EFS, FSx and S3, from one place. You define **backup plans** (schedule and retention), and you can copy backups to other Regions or accounts. It is the usual answer when a question says "centralize" and "backup policy" together.

---

## Databases

### Relational: Amazon RDS and Amazon Aurora

**Amazon RDS** is a managed relational database service. AWS handles provisioning, patching, backups and hardware. You still manage your schema, queries and who can access the data.

- Engines: **MySQL, PostgreSQL, MariaDB, Oracle, Microsoft SQL Server and IBM Db2**.
- **Multi-AZ deployment:** a standby in another AZ with automatic failover. This is for **high availability**.
- **Read replicas:** copies that serve read traffic. This is for **read scaling**, and they can also be in another Region.
- **Automated backups** with point-in-time recovery.

**Amazon Aurora** is AWS's own cloud-built relational engine, **compatible with MySQL and PostgreSQL**. Its storage is distributed and self-healing, replicated across three AZs, and grows automatically. It supports many low-latency read replicas, and **Aurora Serverless** can scale capacity with demand.

> **Exam tip:** Multi-AZ is about availability, read replicas are about performance. The exam loves to swap them.

### NoSQL: Amazon DynamoDB

**Amazon DynamoDB** is a fully managed, **serverless key-value and document database** with **single-digit millisecond** performance at any scale.

- No servers or database engine to manage.
- Scales automatically, with on-demand or provisioned capacity.
- **Global tables** replicate data across Regions for multi-Region apps.
- **DynamoDB Accelerator (DAX)** adds an in-memory cache for even faster reads.

Keywords: "serverless", "key-value", "massive scale", "millisecond latency", "schema flexibility".

### In-memory: Amazon ElastiCache

**ElastiCache** is a managed in-memory cache that supports **Valkey, Memcached and Redis OSS**. You put it in front of a database to cache frequent queries or session data and cut the load on the database. A serverless option is available.

### Data warehouse: Amazon Redshift

**Amazon Redshift** is a managed **data warehouse** for analytics (OLAP) over large volumes of structured and semi-structured data with SQL. If the question mentions "business intelligence", "complex analytical queries over petabytes" or "data warehouse", think Redshift. RDS and Aurora are for transactional workloads (OLTP).

### Purpose-built databases

| Service | Type | Recognize it by |
|---------|------|-----------------|
| **Amazon DocumentDB** | Document | "MongoDB compatibility" |
| **Amazon Neptune** | Graph | "Highly connected data", social networks, fraud detection, recommendations |
| **Amazon Keyspaces** | Wide-column | "Apache Cassandra compatible" |
| **Amazon MemoryDB** | Durable in-memory database | Redis-compatible primary database that needs durability |

Fraud detection is a nice example from banking. Finding rings of accounts, devices and merchants linked together is a graph problem, which is exactly what Neptune is built for.

### Migrating databases: AWS DMS

**AWS Database Migration Service (DMS)** migrates databases to AWS with the **source database staying operational** during the migration, which keeps downtime low.

- **Homogeneous** migration: same engine, for example Oracle to Oracle on RDS.
- **Heterogeneous** migration: different engines, for example Oracle to Aurora PostgreSQL. Convert the schema first with **DMS Schema Conversion** or the **AWS Schema Conversion Tool (SCT)**.
- It can also keep data continuously replicated, for example to feed a data warehouse.

---

## Quick picker

| Question says... | Answer |
|------------------|--------|
| Store any amount of files, images, backups | S3 |
| Archive for years at lowest cost | S3 Glacier Deep Archive |
| Boot volume or database disk for one EC2 instance | EBS |
| Shared file system for many Linux instances | EFS |
| Windows file shares with Active Directory | FSx for Windows File Server |
| On-premises access to cloud storage | Storage Gateway |
| Central backup policies across services | AWS Backup |
| Managed MySQL, PostgreSQL, Oracle, SQL Server | RDS |
| MySQL/PostgreSQL compatible, cloud-native, high performance | Aurora |
| Serverless NoSQL, key-value, millisecond latency | DynamoDB |
| Cache to reduce database load | ElastiCache |
| Analytics data warehouse | Redshift |
| MongoDB workloads | DocumentDB |
| Graph relationships | Neptune |
| Move a database to AWS with minimal downtime | DMS |

---

## Practice questions

**1.** A company stores log files that are accessed often for the first month and then almost never, but must be kept for 7 years at the lowest possible cost. What should they use?
- A. S3 Standard only
- B. S3 Lifecycle rules that transition objects to S3 Glacier Deep Archive
- C. EBS snapshots
- D. S3 One Zone-IA only

**2.** Several Linux EC2 instances across multiple Availability Zones need to read and write the same files at the same time. Which service fits?
- A. Amazon EBS
- B. EC2 instance store
- C. Amazon EFS
- D. Amazon S3 Glacier Flexible Retrieval

**3.** A company wants its RDS database to keep running automatically if the Availability Zone hosting it fails. What should it enable?
- A. Read replicas
- B. Multi-AZ deployment
- C. Amazon ElastiCache
- D. S3 Cross-Region Replication

**4.** An application needs a serverless database that stores key-value data and returns results in single-digit milliseconds at any scale. Which service fits?
- A. Amazon Redshift
- B. Amazon RDS for MySQL
- C. Amazon DynamoDB
- D. Amazon Neptune

**5.** A company wants to replace its physical tape library with cloud storage, without changing its existing backup software. Which service should it use?
- A. AWS Backup
- B. Storage Gateway Tape Gateway
- C. Amazon FSx for Lustre
- D. Amazon EFS

**6.** A bank wants to move its on-premises Oracle database to Amazon Aurora PostgreSQL while the source stays in use. Which combination fits?
- A. AWS DMS with schema conversion
- B. AWS Backup with cross-Region copy
- C. Amazon S3 Transfer Acceleration
- D. Amazon ElastiCache

**7.** Which of the following AWS services provide shared file storage? (Choose TWO.)
- A. Amazon EFS
- B. Amazon EBS
- C. Amazon FSx
- D. Amazon DynamoDB
- E. EC2 instance store

<details>
<summary>Answers</summary>

1. **B.** Lifecycle rules move aging data to cheaper classes automatically. Deep Archive is the cheapest for long retention.
2. **C.** EFS is a shared NFS file system that many Linux instances across AZs can mount. An EBS volume lives in one AZ.
3. **B.** Multi-AZ keeps a standby in another AZ with automatic failover. Read replicas are for read scaling.
4. **C.** DynamoDB is serverless, key-value and document, with single-digit millisecond performance.
5. **B.** Tape Gateway presents a virtual tape library to existing backup software and stores tapes in S3.
6. **A.** Different engines means a heterogeneous migration: convert the schema, then use DMS to move the data while the source keeps running.
7. **A and C.** EFS and FSx are managed file systems. EBS and instance store are block storage, and DynamoDB is a NoSQL database.

</details>

---

## Key takeaways

- Object (S3), block (EBS, instance store), file (EFS, FSx). Know which is which.
- **S3**: 11 nines durability, encrypted by default, and storage classes chosen by access frequency. **Lifecycle rules** automate transitions and expiry.
- **EBS** is per-AZ, persistent. **Instance store** is fast but temporary. **EFS** is shared Linux NFS. **FSx** covers Windows, Lustre, NetApp ONTAP and OpenZFS.
- **Storage Gateway** connects on-premises to cloud storage. **AWS Backup** centralizes backups.
- **RDS/Aurora** for relational (Multi-AZ = availability, read replicas = performance). **DynamoDB** for serverless NoSQL. **ElastiCache** for caching. **Redshift** for analytics. **DocumentDB**, **Neptune**, **Keyspaces** for specific data models. **DMS** for migration.

**Next up, Part 9:** AI/ML, analytics and the other service categories, from SageMaker AI and Bedrock to Athena, Kinesis, SQS, SNS and CloudWatch.

## References

- [Understanding and managing Amazon S3 storage classes (AWS documentation)](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html)
- [Databases: Overview of Amazon Web Services (AWS whitepaper)](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/database.html)
- [What is Amazon RDS? (AWS documentation)](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html)
- [AWS Storage Gateway FAQs](https://aws.amazon.com/storagegateway/faqs/)
