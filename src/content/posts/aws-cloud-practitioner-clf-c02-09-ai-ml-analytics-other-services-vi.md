---
title: "AWS CLF-C02 Phần 9: AI/ML, Analytics và service khác"
description: "SageMaker AI vs Bedrock, Athena vs Glue vs EMR, SQS vs SNS vs EventBridge: cách nhận ra từng service trong câu hỏi CLF-C02."
published: 2027-01-12T01:00:00.000Z
draft: true
pubDate: 2027-01-12T01:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-09-ai-ml-analytics-other-services-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - ai-ml
  - analytics
  - application-integration
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 9
  total: 10
---

Phần 7 và 8 đã đi qua phần "lõi" của Domain 3: compute, networking, storage và database. Phần này là cái đuôi dài của Domain 3. Có rất nhiều service, nhưng đề thi chỉ hỏi một điều về mỗi service: **nó giải quyết vấn đề gì?** Bạn không cần biết cấu hình. Bạn chỉ cần ghép một use case một dòng với đúng tên service.

Cách mình học: nhớ mỗi service theo cặp "từ khóa trong câu hỏi → tên service". Đề thi được viết đúng theo kiểu đó.

---

## AI và machine learning: ba tầng

AWS chia các dịch vụ AI thành nhiều tầng. Biết service thuộc tầng nào là giải được phần lớn câu hỏi.

| Tầng | Dành cho ai | Service |
|------|-------------|---------|
| **Tự xây model** | Data scientist và ML engineer | **Amazon SageMaker AI** |
| **Dùng foundation model (generative AI)** | Developer xây ứng dụng gen AI | **Amazon Bedrock** |
| **AI service dùng ngay** | Developer bất kỳ, không cần kiến thức ML | Rekognition, Comprehend, Polly, Transcribe, Translate, Lex, Textract và các service khác |

### Amazon SageMaker AI

Service fully managed để **build, train và deploy** model machine learning của riêng bạn. Nó cung cấp notebook, training job, hosting model và công cụ MLOps. Nếu câu hỏi nhắc tới "data scientist", "train một custom model" hay "deploy model lên endpoint", hãy nghĩ tới SageMaker AI.

> Trước đây service này tên là Amazon SageMaker. Từ cuối 2024, "Amazon SageMaker" là tên của một nền tảng rộng hơn cho data, analytics và AI, còn service ML bên trong là **SageMaker AI**. Câu hỏi có thể dùng cả hai tên cho việc xây model ML.

### Amazon Bedrock

Service fully managed cho bạn **truy cập foundation model qua API**, từ Amazon và các công ty AI hàng đầu khác. Bạn có thể xây chatbot, công cụ tóm tắt, agent, và tùy biến model với dữ liệu của mình mà không phải quản lý hạ tầng. Từ khóa: "generative AI", "foundation model", "large language model", "xây ứng dụng gen AI".

**SageMaker AI vs Bedrock:** SageMaker AI để tự xây và train model. Bedrock để dùng foundation model có sẵn qua API.

### AI service dùng ngay

Đây là phần hay ra đề nhất trong mảng AI. Mỗi service làm đúng một việc.

| Service | Làm gì | Từ khóa trong câu hỏi |
|---------|--------|----------------------|
| **Amazon Rekognition** | Phân tích ảnh và video | Nhận diện khuôn mặt, vật thể, nhãn, nội dung không phù hợp trong ảnh hoặc video |
| **Amazon Textract** | Trích xuất text, form và bảng từ tài liệu scan | "Form scan", "hóa đơn", "lấy dữ liệu từ PDF" |
| **Amazon Comprehend** | Xử lý ngôn ngữ tự nhiên trên text | Sentiment, key phrase, entity, phát hiện PII trong text |
| **Amazon Transcribe** | Speech to text | "Chuyển ghi âm cuộc gọi thành text", phụ đề |
| **Amazon Polly** | Text to speech | "Đọc text thành tiếng", giọng nói tự nhiên |
| **Amazon Translate** | Dịch text giữa các ngôn ngữ | "Bản địa hóa nội dung", đa ngôn ngữ |
| **Amazon Lex** | Xây giao diện hội thoại (chatbot, voice bot) | "Chatbot", "hội thoại bằng giọng nói và text" |
| **Amazon Kendra** | Tìm kiếm thông minh trên tài liệu doanh nghiệp | "Tìm tài liệu nội bộ bằng ngôn ngữ tự nhiên" |
| **Amazon Personalize** | Gợi ý theo thời gian thực | "Khách mua món này cũng mua..." |

Các cặp dễ nhầm:

- **Transcribe vs Polly:** Transcribe = audio *vào*, text *ra*. Polly = text *vào*, audio *ra*.
- **Textract vs Comprehend:** Textract *lấy* text ra khỏi ảnh tài liệu. Comprehend *hiểu* nội dung text bạn đã có.
- **Rekognition vs Textract:** Rekognition nhìn vật thể và khuôn mặt. Textract đọc tài liệu.

Một ví dụ ngân hàng kết hợp các service: khách gọi tới contact center, **Transcribe** chuyển cuộc gọi thành text, **Comprehend** chấm sentiment và đánh dấu PII, và hồ sơ vay bản scan được upload sau đó đi qua **Textract** để điền các trường của form. Không bước nào cần train model.

### Amazon Q

Amazon Q là **trợ lý generative AI** của AWS. Trong đề, hãy nhận ra nó là "trợ lý AI trả lời câu hỏi về AWS, về code hoặc về dữ liệu doanh nghiệp".

- **Amazon Q Developer** giúp người xây dựng trên AWS: trả lời câu hỏi về AWS trong console, giải thích lỗi và hỗ trợ viết code.
- **Amazon Q Business** trả lời câu hỏi dựa trên dữ liệu nội bộ của công ty.

> **Cập nhật trạng thái (tháng 12/2026):** Amazon Q Business và Amazon Kendra hiện ở trạng thái maintenance (khách hàng cũ vẫn dùng được, khách hàng mới không thể đăng ký). AWS hướng khách hàng mới sang **AWS Quick** cho các tính năng kiểu Q Business. Các plugin IDE của Amazon Q Developer đang bị sunset và thay bằng Kiro, còn Q Developer trong AWS Management Console vẫn tiếp tục. Exam guide vẫn liệt kê các tên này nên bạn cần biết chúng làm gì, nhưng hãy kiểm tra trạng thái hiện tại trước khi chọn cho dự án thật.

---

## Analytics

Câu hỏi analytics thường mô tả **dữ liệu nằm ở đâu** và **đến nhanh cỡ nào**. Dựa vào đó mà chọn.

| Service | Làm gì | Từ khóa trong câu hỏi |
|---------|--------|----------------------|
| **Amazon Athena** | Query SQL serverless trực tiếp trên dữ liệu trong S3 | "Query S3 bằng SQL", "không hạ tầng", trả tiền theo query |
| **AWS Glue** | ETL serverless kèm Data Catalog trung tâm | "Extract, transform, load", "khám phá và catalog dữ liệu" |
| **Amazon EMR** | Các framework big data được quản lý như Apache Spark và Hadoop | "Hadoop", "Spark", "xử lý quy mô petabyte" |
| **Amazon Kinesis Data Streams** | Thu nhận và xử lý dữ liệu streaming theo thời gian thực | "Clickstream real-time", "telemetry IoT", "streaming" |
| **Amazon Data Firehose** | Đẩy dữ liệu streaming vào đích như S3 hoặc Redshift | "Đưa dữ liệu streaming vào S3" mà không cần viết code |
| **Amazon OpenSearch Service** | Tìm kiếm và phân tích log | "Full-text search", "dashboard phân tích log" |
| **AWS Quick Sight** | Dashboard business intelligence | "Dashboard", "trực quan hóa dữ liệu", "BI" |
| **Amazon Redshift** | Data warehouse (đã nói ở Phần 8) | "Data warehouse", "OLAP" |

> **Tên thay đổi:** Amazon Data Firehose trước đây là Kinesis Data Firehose, và AWS Quick Sight trước đây là Amazon QuickSight. Câu hỏi luyện tập cũ dùng tên cũ. Use case thì vẫn vậy.

Một luồng điển hình: dữ liệu vào **S3**, **Glue** catalog nó, **Athena** query bằng SQL, và **Quick Sight** hiển thị kết quả trên dashboard. Nếu dữ liệu chảy vào liên tục, đặt **Kinesis** ở đầu luồng.

---

## Application integration: tách rời hệ thống

Integration là công việc hằng ngày của mình. Trong ngân hàng, gần như không bao giờ để kênh mobile gọi thẳng vào core. Ta đặt một queue hoặc event bus ở giữa để core chậm không kéo sập kênh. Đề thi gọi đây là **loose coupling**.

| Service | Mô hình | Từ khóa trong câu hỏi |
|---------|---------|----------------------|
| **Amazon SQS** | Message **queue**. Producer đẩy message vào, consumer lấy ra theo tốc độ của mình | "Decouple", "buffer", "xử lý đơn hàng bất đồng bộ" |
| **Amazon SNS** | Thông báo **pub/sub**. Một message được đẩy tới nhiều subscriber (email, SMS, SQS, Lambda) | "Fan out", "thông báo cho subscriber", "gửi cảnh báo" |
| **Amazon EventBridge** | **Event bus** serverless. Định tuyến event từ AWS service, ứng dụng của bạn và đối tác SaaS bằng rule; chạy được cả lịch | "Event-driven", "phản ứng với event từ ứng dụng SaaS", "scheduled rule" |
| **AWS Step Functions** | **Điều phối workflow** bằng state machine trực quan | "Phối hợp nhiều Lambda function", "workflow nhiều bước", "retry và xử lý lỗi" |
| **Amazon MQ** | Message broker được quản lý cho Apache ActiveMQ và RabbitMQ | "Migrate ứng dụng đang dùng JMS/AMQP" mà không viết lại |

**SQS vs SNS:** SQS là pull và mỗi message do một consumer xử lý. SNS là push tới nhiều subscriber cùng lúc. Hai service hay đi cùng nhau: SNS fan out tới nhiều SQS queue.

---

## Giám sát: Amazon CloudWatch

**Amazon CloudWatch** thu thập **metric, log và alarm** cho tài nguyên và ứng dụng. Ví dụ: "cảnh báo khi CPU trên 80%" hay "thu thập log ứng dụng". CloudWatch alarm có thể kích hoạt hành động như Auto Scaling hoặc gửi thông báo SNS.

Bộ ba kinh điển hay bị nhầm (Phần 4 nói đầy đủ):

| Câu hỏi muốn biết... | Service |
|----------------------|---------|
| "Tài nguyên của tôi **chạy thế nào**?" (metric, log, alarm) | **CloudWatch** |
| "**Ai** đã làm gì, lúc nào?" (API call) | **CloudTrail** |
| "Tài nguyên **được cấu hình** ra sao, có thay đổi không?" | **AWS Config** |

**AWS X-Ray** bổ sung tracing request cho ứng dụng phân tán: "tìm microservice nào đang chậm".

---

## Developer tools

| Service | Làm gì |
|---------|--------|
| **AWS CodeCommit** | Git repository private được quản lý |
| **AWS CodeBuild** | Build code và chạy test, trả tiền theo phút build |
| **AWS CodeDeploy** | Tự động deploy lên EC2, server on-premises, Lambda và ECS |
| **AWS CodePipeline** | Pipeline CI/CD nối source, build, test và deploy với nhau |
| **AWS CodeArtifact** | Repository artifact được quản lý cho package (npm, Maven, PyPI và nhiều loại khác) |
| **AWS CloudShell** | Shell chạy trên trình duyệt trong console, đã được xác thực sẵn |
| **AWS X-Ray** | Tracing và debug ứng dụng phân tán |

Mẹo nhớ: **Commit → Build → Deploy**, và **Pipeline** nối chúng lại.

Với phát triển front-end và mobile, cần biết **AWS Amplify** (xây và host ứng dụng web, mobile nhanh) và **AWS AppSync** (GraphQL API được quản lý).

---

## End-user computing

| Service | Làm gì | Từ khóa trong câu hỏi |
|---------|--------|----------------------|
| **Amazon WorkSpaces** | Virtual desktop được quản lý (Windows hoặc Linux) | "Virtual desktop", "nhân viên làm việc từ xa", "VDI" |
| **Amazon WorkSpaces Applications** | Stream từng ứng dụng desktop tới trình duyệt | "Stream một ứng dụng", không cần cả desktop |

> Amazon WorkSpaces Applications trước đây tên là **Amazon AppStream 2.0**, câu hỏi cũ dùng tên này.

Ngân hàng thích virtual desktop cho contractor và team offshore: dữ liệu nằm trong AWS, không có gì lưu trên laptop.

---

## Internet of Things

| Service | Làm gì |
|---------|--------|
| **AWS IoT Core** | Kết nối thiết bị lên cloud một cách an toàn và định tuyến message của chúng |
| **AWS IoT Greengrass** | Chạy code và ML inference ngay trên thiết bị edge, đồng bộ với cloud |

Từ khóa: "hàng tỷ thiết bị", "dữ liệu cảm biến", "xử lý dữ liệu tại edge".

---

## Các nhóm khác, mỗi cái một dòng

- **Amazon Connect:** contact center trên cloud.
- **Amazon SES (Simple Email Service):** gửi email giao dịch và marketing với quy mô lớn.
- **AWS Device Farm:** test ứng dụng mobile và web trên thiết bị thật.

---

## Câu hỏi luyện tập

**1.** Một công ty muốn xây chatbot chăm sóc khách hàng dùng large language model, mà không phải tự train hay host model. Service nào phù hợp nhất?
- A. Amazon SageMaker AI
- B. Amazon Bedrock
- C. Amazon Comprehend
- D. Amazon Polly

**2.** Một ngân hàng nhận hàng nghìn form mở tài khoản bản scan và muốn tự động trích xuất giá trị các trường và bảng. Nên dùng service nào?
- A. Amazon Rekognition
- B. Amazon Comprehend
- C. Amazon Textract
- D. Amazon Transcribe

**3.** Một team dữ liệu lưu file log trong Amazon S3 và muốn chạy query SQL ad hoc trên đó mà không phải tạo server nào. Service nào đáp ứng?
- A. Amazon EMR
- B. Amazon Athena
- C. Amazon Redshift
- D. AWS Glue

**4.** Một order service phải chuyển việc cho payment service, mà payment service đôi khi bị chậm. Team muốn đơn hàng được giữ an toàn cho tới khi payment service xử lý được. Service nào nên đặt ở giữa?
- A. Amazon SNS
- B. Amazon SQS
- C. Amazon CloudWatch
- D. AWS Step Functions

**5.** Một công ty muốn một event duy nhất đồng thời gửi thông báo tới danh sách email, kích hoạt một Lambda function và thêm message vào một queue. Service nào được thiết kế cho kiểu fan-out này?
- A. Amazon SNS
- B. Amazon SQS
- C. AWS CodePipeline
- D. Amazon Kinesis Data Streams

**6.** Service AWS nào cung cấp virtual desktop được quản lý cho nhân viên làm việc từ xa?
- A. Amazon WorkSpaces
- B. AWS IoT Greengrass
- C. Amazon Connect
- D. AWS CloudShell

**7.** Một team muốn chuyển ghi âm cuộc gọi hỗ trợ thành text rồi đo sentiment của khách hàng, không train model nào. Nên dùng những service nào? (Chọn HAI.)
- A. Amazon Polly
- B. Amazon Transcribe
- C. Amazon Rekognition
- D. Amazon Comprehend
- E. Amazon SageMaker AI

<details>
<summary>Đáp án</summary>

1. **B.** Bedrock cho truy cập foundation model qua API, không phải quản lý hạ tầng. SageMaker AI dành cho việc tự xây và train model.
2. **C.** Textract trích xuất text, form và bảng từ tài liệu scan. Rekognition phân tích ảnh để tìm vật thể và khuôn mặt, không đọc các trường của tài liệu.
3. **B.** Athena là SQL serverless chạy thẳng trên S3. EMR dành cho xử lý big data với Spark/Hadoop, Redshift là data warehouse, còn Glue dùng cho ETL và catalog.
4. **B.** SQS queue giữ message để consumer xử lý theo tốc độ của mình. Đó là decoupling.
5. **A.** SNS đẩy một message tới nhiều subscriber, gồm email, Lambda và SQS.
6. **A.** WorkSpaces là service virtual desktop được quản lý.
7. **B và D.** Transcribe chuyển giọng nói thành text, còn Comprehend nhận diện sentiment trong text đó. Polly làm ngược lại, từ text thành giọng nói.

</details>

---

## Ghi nhớ

- AI có ba tầng: **SageMaker AI** (tự xây), **Bedrock** (dùng foundation model), và **AI service dùng ngay** (mỗi service một việc).
- Học theo cặp: Transcribe = speech to text, Polly = text to speech, Textract = tài liệu, Rekognition = ảnh và video, Comprehend = ý nghĩa của text, Lex = chatbot.
- Analytics: **Athena** = SQL trên S3, **Glue** = ETL và catalog, **EMR** = Spark/Hadoop, **Kinesis** = stream real-time, **Quick Sight** = dashboard.
- Integration: **SQS** = queue, **SNS** = thông báo fan-out, **EventBridge** = event bus, **Step Functions** = workflow.
- **CloudWatch** = hiệu năng, **CloudTrail** = ai làm gì, **Config** = lịch sử cấu hình.
- Nhiều service vừa đổi tên hoặc chuyển sang maintenance. Hãy biết cả tên cũ và tên mới.

**Phần 10:** billing, pricing và Support. Các lựa chọn mua EC2, Free Tier, công cụ quản lý chi phí và các AWS Support plan.

## Tài liệu tham khảo

- [Choosing a generative AI service (AWS Decision Guides)](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/genai-guide.html)
- [What is AWS Quick? (AWS Quick User Guide)](https://docs.aws.amazon.com/quick/latest/userguide/what-is.html)
- [Services in Maintenance (AWS General Reference)](https://docs.aws.amazon.com/general/latest/gr/maintenance_services.html)
- [Amazon Q Developer end-of-support announcement](https://aws.amazon.com/blogs/devops/amazon-q-developer-end-of-support-announcement/)
