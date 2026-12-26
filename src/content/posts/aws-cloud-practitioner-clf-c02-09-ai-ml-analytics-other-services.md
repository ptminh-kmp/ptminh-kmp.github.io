---
title: "AWS CLF-C02 Part 9: AI/ML, Analytics and Other Services"
description: "SageMaker AI vs Bedrock, Athena vs Glue vs EMR, SQS vs SNS vs EventBridge, and more: how to recognize each service in a CLF-C02 question."
published: 2027-01-12T01:00:00.000Z
draft: true
pubDate: 2027-01-12T01:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-09-ai-ml-analytics-other-services
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - ai-ml
  - analytics
  - application-integration
category: aws
lang: en
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 9
  total: 10
---

Parts 7 and 8 covered the "core" of Domain 3: compute, networking, storage and databases. This part is the long tail of Domain 3. There are many services here, but the exam only asks one thing about each of them: **what problem does it solve?** You never need to configure them. You need to match a one-line use case to a name.

My approach: learn each service as a pair of "keyword in the question → service name". That is exactly how these questions are written.

---

## AI and machine learning: three layers

AWS groups its AI offerings in layers. Knowing the layer makes most questions easy.

| Layer | Who it is for | Service |
|-------|---------------|---------|
| **Build your own models** | Data scientists and ML engineers | **Amazon SageMaker AI** |
| **Use foundation models (generative AI)** | Developers building gen AI apps | **Amazon Bedrock** |
| **Ready-made AI services** | Any developer, no ML skills needed | Rekognition, Comprehend, Polly, Transcribe, Translate, Lex, Textract and others |

### Amazon SageMaker AI

A fully managed service to **build, train and deploy** your own machine learning models. It gives you notebooks, training jobs, model hosting and MLOps tooling. If the question mentions "data scientists", "train a custom model" or "deploy a model to an endpoint", think SageMaker AI.

> The service used to be called just Amazon SageMaker. Since late 2024, "Amazon SageMaker" is the name of a broader data, analytics and AI platform, and the ML service inside it is **SageMaker AI**. Exam questions may use either name for ML model building.

### Amazon Bedrock

A fully managed service that gives you **API access to foundation models** from Amazon and other leading AI companies. You can build chatbots, summarizers and agents, and customize models with your own data, without managing any infrastructure. Keywords: "generative AI", "foundation model", "large language model", "build a gen AI application".

**SageMaker AI vs Bedrock:** SageMaker AI is for building and training your own models. Bedrock is for using existing foundation models through an API.

### Ready-made AI services

These are the most tested part of the AI section. Each one does one job.

| Service | What it does | Question keywords |
|---------|--------------|-------------------|
| **Amazon Rekognition** | Analyze images and video | Detect faces, objects, labels, unsafe content in photos or video |
| **Amazon Textract** | Extract text, forms and tables from scanned documents | "Scanned forms", "invoices", "extract data from PDFs" |
| **Amazon Comprehend** | Natural language processing on text | Sentiment, key phrases, entities, detect PII in text |
| **Amazon Transcribe** | Speech to text | "Convert call recordings to text", subtitles |
| **Amazon Polly** | Text to speech | "Read text aloud", lifelike voice |
| **Amazon Translate** | Translate text between languages | "Localize content", multilingual |
| **Amazon Lex** | Build conversational interfaces (chatbots, voice bots) | "Chatbot", "voice and text conversation" |
| **Amazon Kendra** | Intelligent search over enterprise documents | "Search internal documents using natural language" |
| **Amazon Personalize** | Real-time recommendations | "Customers who bought this also bought" |

Easy pairs to mix up:

- **Transcribe vs Polly:** Transcribe = audio *in*, text *out*. Polly = text *in*, audio *out*.
- **Textract vs Comprehend:** Textract *pulls* text out of a document image. Comprehend *understands* text you already have.
- **Rekognition vs Textract:** Rekognition sees objects and faces. Textract reads documents.

A banking example that combines them: a customer calls the contact center, **Transcribe** turns the call into text, **Comprehend** scores the sentiment and flags PII, and a scanned loan application uploaded later goes through **Textract** to fill the form fields. None of those steps requires training a model.

### Amazon Q

Amazon Q is AWS's **generative AI assistant**. On the exam, recognize it as "an AI assistant that answers questions about AWS, your code or your business data".

- **Amazon Q Developer** helps people build on AWS: answering AWS questions in the console, explaining errors and helping with code.
- **Amazon Q Business** answers questions over a company's internal data.

> **Status check (December 2026):** Amazon Q Business and Amazon Kendra are now in maintenance (existing customers keep using them, new customers cannot onboard). AWS points new customers to **AWS Quick** for Q Business-style capabilities. The Amazon Q Developer IDE plugins are being sunset in favor of Kiro, while Q Developer inside the AWS Management Console continues. The exam guide still lists these names, so know what they do, but check the current status before choosing them for a real project.

---

## Analytics

Analytics questions usually describe **where the data is** and **how fast it arrives**. Use that to pick.

| Service | What it does | Question keywords |
|---------|--------------|-------------------|
| **Amazon Athena** | Serverless SQL queries directly on data in S3 | "Query S3 with SQL", "no infrastructure", pay per query |
| **AWS Glue** | Serverless ETL plus a central Data Catalog | "Extract, transform, load", "discover and catalog data" |
| **Amazon EMR** | Managed big data frameworks such as Apache Spark and Hadoop | "Hadoop", "Spark", "petabyte-scale processing" |
| **Amazon Kinesis Data Streams** | Ingest and process streaming data in real time | "Real-time clickstream", "IoT telemetry", "streaming" |
| **Amazon Data Firehose** | Load streaming data into destinations like S3 or Redshift | "Deliver streaming data to S3" with no code |
| **Amazon OpenSearch Service** | Search and log analytics | "Full-text search", "log analytics dashboards" |
| **AWS Quick Sight** | Business intelligence dashboards | "Dashboards", "visualize data", "BI" |
| **Amazon Redshift** | Data warehouse (covered in Part 8) | "Data warehouse", "OLAP" |

> **Names change:** Amazon Data Firehose was called Kinesis Data Firehose, and AWS Quick Sight was called Amazon QuickSight. Older practice questions use the old names. The use case is the same.

A typical flow: data lands in **S3**, **Glue** catalogs it, **Athena** queries it with SQL, and **Quick Sight** shows the results on a dashboard. If the data streams in continuously, put **Kinesis** at the front.

---

## Application integration: decoupling

Integration is my daily work. In banking, you almost never let a mobile channel call the core system directly. You put a queue or an event bus in between so a slow core does not take the channel down. The exam calls this **loose coupling**.

| Service | Pattern | Question keywords |
|---------|---------|-------------------|
| **Amazon SQS** | Message **queue**. Producers put messages in, consumers pull them out at their own pace | "Decouple", "buffer", "process orders asynchronously" |
| **Amazon SNS** | **Pub/sub** notifications. One message pushed to many subscribers (email, SMS, SQS, Lambda) | "Fan out", "notify subscribers", "send alerts" |
| **Amazon EventBridge** | Serverless **event bus**. Routes events from AWS services, your apps and SaaS partners using rules; also runs schedules | "Event-driven", "react to events from SaaS apps", "scheduled rule" |
| **AWS Step Functions** | **Workflow orchestration** with a visual state machine | "Coordinate multiple Lambda functions", "multi-step workflow", "retries and error handling" |
| **Amazon MQ** | Managed message broker for Apache ActiveMQ and RabbitMQ | "Migrate existing app that uses JMS/AMQP" without rewriting |

**SQS vs SNS:** SQS is pull and one consumer handles each message. SNS is push to many subscribers at once. They are often combined: SNS fans out to several SQS queues.

---

## Monitoring: Amazon CloudWatch

**Amazon CloudWatch** collects **metrics, logs and alarms** for your resources and applications. Example: "alert when CPU is above 80%" or "collect application logs". CloudWatch alarms can trigger actions such as Auto Scaling or an SNS notification.

The classic three-way confusion (Part 4 has the full story):

| Question asks... | Service |
|------------------|---------|
| "How is my resource **performing**?" (metrics, logs, alarms) | **CloudWatch** |
| "**Who** did what, and when?" (API calls) | **CloudTrail** |
| "How is my resource **configured**, and did it change?" | **AWS Config** |

**AWS X-Ray** adds request tracing for distributed applications: "find which microservice is slow".

---

## Developer tools

| Service | What it does |
|---------|--------------|
| **AWS CodeCommit** | Managed private Git repositories |
| **AWS CodeBuild** | Compiles code and runs tests, pay per build minute |
| **AWS CodeDeploy** | Automates deployments to EC2, on-premises servers, Lambda and ECS |
| **AWS CodePipeline** | CI/CD pipeline that ties source, build, test and deploy together |
| **AWS CodeArtifact** | Managed artifact repository for packages (npm, Maven, PyPI and more) |
| **AWS CloudShell** | Browser-based shell in the console, already authenticated |
| **AWS X-Ray** | Tracing and debugging of distributed apps |

Memory trick: **Commit → Build → Deploy**, and **Pipeline** connects them.

For front-end and mobile development, know **AWS Amplify** (build and host web and mobile apps quickly) and **AWS AppSync** (managed GraphQL APIs).

---

## End-user computing

| Service | What it does | Question keywords |
|---------|--------------|-------------------|
| **Amazon WorkSpaces** | Managed virtual desktops (Windows or Linux) | "Virtual desktop", "remote employees", "VDI" |
| **Amazon WorkSpaces Applications** | Stream individual desktop applications to a browser | "Stream an application", no full desktop |

> Amazon WorkSpaces Applications was previously named **Amazon AppStream 2.0**, and older questions use that name.

Banks like virtual desktops for contractors and offshore teams: the data stays in AWS and nothing is stored on the laptop.

---

## Internet of Things

| Service | What it does |
|---------|--------------|
| **AWS IoT Core** | Securely connect devices to the cloud and route their messages |
| **AWS IoT Greengrass** | Run code and ML inference locally on edge devices, syncing with the cloud |

Keywords: "billions of devices", "sensor data", "process data at the edge".

---

## Other categories worth one line each

- **Amazon Connect:** cloud contact center.
- **Amazon SES (Simple Email Service):** send transactional and marketing email at scale.
- **AWS Device Farm:** test mobile and web apps on real devices.

---

## Practice questions

**1.** A company wants to build a customer service chatbot that uses a large language model, without training or hosting the model itself. Which service is the best fit?
- A. Amazon SageMaker AI
- B. Amazon Bedrock
- C. Amazon Comprehend
- D. Amazon Polly

**2.** A bank receives thousands of scanned account-opening forms and wants to extract the field values and tables automatically. Which service should it use?
- A. Amazon Rekognition
- B. Amazon Comprehend
- C. Amazon Textract
- D. Amazon Transcribe

**3.** A data team stores log files in Amazon S3 and wants to run ad hoc SQL queries on them without provisioning any servers. Which service meets this need?
- A. Amazon EMR
- B. Amazon Athena
- C. Amazon Redshift
- D. AWS Glue

**4.** An order service must hand off work to a payment service that sometimes slows down. The team wants orders to wait safely until the payment service can process them. Which service should sit between them?
- A. Amazon SNS
- B. Amazon SQS
- C. Amazon CloudWatch
- D. AWS Step Functions

**5.** A company wants a single event to notify an email list, trigger a Lambda function and add a message to a queue at the same time. Which service is designed for this fan-out?
- A. Amazon SNS
- B. Amazon SQS
- C. AWS CodePipeline
- D. Amazon Kinesis Data Streams

**6.** Which AWS service provides managed virtual desktops for remote employees?
- A. Amazon WorkSpaces
- B. AWS IoT Greengrass
- C. Amazon Connect
- D. AWS CloudShell

**7.** A team wants to turn recorded support calls into text and then measure customer sentiment, without training any model. Which services should it use? (Choose TWO.)
- A. Amazon Polly
- B. Amazon Transcribe
- C. Amazon Rekognition
- D. Amazon Comprehend
- E. Amazon SageMaker AI

<details>
<summary>Answers</summary>

1. **B.** Bedrock gives API access to foundation models with no infrastructure to manage. SageMaker AI is for building and training your own models.
2. **C.** Textract extracts text, forms and tables from scanned documents. Rekognition analyzes images for objects and faces, not document fields.
3. **B.** Athena is serverless SQL directly on S3. EMR is for big data processing with Spark or Hadoop, Redshift is a data warehouse, and Glue is for ETL and cataloging.
4. **B.** An SQS queue buffers messages so the consumer processes them at its own pace. That is decoupling.
5. **A.** SNS pushes one message to many subscribers, including email, Lambda and SQS.
6. **A.** WorkSpaces is the managed virtual desktop service.
7. **B and D.** Transcribe converts speech to text, and Comprehend detects sentiment in that text. Polly goes the other way, from text to speech.

</details>

---

## Key takeaways

- AI has three layers: **SageMaker AI** (build your own), **Bedrock** (use foundation models), and **ready-made AI services** (one job each).
- Learn the pairs: Transcribe = speech to text, Polly = text to speech, Textract = documents, Rekognition = images and video, Comprehend = meaning of text, Lex = chatbots.
- Analytics: **Athena** = SQL on S3, **Glue** = ETL and catalog, **EMR** = Spark/Hadoop, **Kinesis** = real-time streams, **Quick Sight** = dashboards.
- Integration: **SQS** = queue, **SNS** = fan-out notifications, **EventBridge** = event bus, **Step Functions** = workflows.
- **CloudWatch** = performance, **CloudTrail** = who did what, **Config** = configuration history.
- Several services were renamed or moved to maintenance recently. Know the old and new names.

**Next up, Part 10:** billing, pricing and Support. EC2 purchase options, the Free Tier, the cost management tools, and the AWS Support plans.

## References

- [Choosing a generative AI service (AWS Decision Guides)](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/genai-guide.html)
- [What is AWS Quick? (AWS Quick User Guide)](https://docs.aws.amazon.com/quick/latest/userguide/what-is.html)
- [Services in Maintenance (AWS General Reference)](https://docs.aws.amazon.com/general/latest/gr/maintenance_services.html)
- [Amazon Q Developer end-of-support announcement](https://aws.amazon.com/blogs/devops/amazon-q-developer-end-of-support-announcement/)
