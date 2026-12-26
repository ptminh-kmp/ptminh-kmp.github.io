---
title: "AWS Cloud Practitioner (CLF-C02) — Phần 4: Shared Responsibility Model, governance và compliance"
description: "Ai bảo mật cái gì trên AWS, trách nhiệm thay đổi thế nào giữa EC2, RDS, Lambda và S3, tìm báo cáo compliance ở đâu, CloudTrail vs CloudWatch vs Config, AWS Organizations và SCP, Control Tower, và mã hóa với KMS."
published: 2026-12-26
pubDate: 2026-12-26T12:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-04-shared-responsibility-compliance-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - security
  - compliance
  - governance
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 4
  total: 10
---

Xong Domain 1, giờ chúng ta sang Domain 2, **Security and Compliance**, domain lớn nhất của đề với 30%. Phần này đi qua phần nền tảng:

- **2.1** AWS shared responsibility model.
- **2.2** Các khái niệm security, governance và compliance: báo cáo compliance nằm ở đâu, audit và logging, governance nhiều account, và mã hóa.

Phần 5 sẽ đi tiếp vào IAM và từng security service (GuardDuty, Inspector, Shield, WAF và các "anh em").

---

## Shared responsibility model

Bảo mật trên AWS là chuyện hợp tác. AWS tóm gọn bằng hai cụm từ bạn nên học thuộc:

- **AWS chịu trách nhiệm security *of* the cloud.** Data center vật lý, phần cứng, mạng, và phần mềm vận hành các AWS service.
- **Khách hàng chịu trách nhiệm security *in* the cloud.** Dữ liệu của bạn, ai được truy cập, và bạn cấu hình các service mình dùng ra sao.

| AWS (security OF the cloud) | Khách hàng (security IN the cloud) |
|-----------------------------|------------------------------------|
| An ninh vật lý của data center | Dữ liệu khách hàng và việc phân loại dữ liệu |
| Hạ tầng phần cứng, storage và mạng | Identity and access management (user, role, quyền) |
| Lớp ảo hóa (hypervisor) | Vá guest operating system trên EC2 |
| Hạ tầng toàn cầu: Region, Availability Zone, edge location | Code ứng dụng và bảo mật của nó |
| Phần mềm của managed service (ví dụ vá engine RDS, nền tảng runtime của Lambda) | Cấu hình mạng và firewall (security group, network ACL) |
| | Lựa chọn mã hóa cho dữ liệu at rest và in transit |

### Trách nhiệm thay đổi theo service

Service càng được quản lý sẵn, AWS càng gánh nhiều. Đây là ý được hỏi nhiều nhất trong task statement này.

| | Amazon EC2 (IaaS) | Amazon RDS (managed) | AWS Lambda (serverless) | Amazon S3 (abstracted) |
|---|---|---|---|---|
| Host vật lý, mạng, cơ sở vật chất | AWS | AWS | AWS | AWS |
| Vá operating system | **Khách hàng** | AWS | AWS | AWS |
| Vá database engine / runtime | **Khách hàng** (nếu tự cài) | AWS | AWS | n/a |
| Code ứng dụng | Khách hàng | Khách hàng | Khách hàng | n/a |
| Security group / truy cập mạng | Khách hàng | Khách hàng | Khách hàng (nếu chạy trong VPC) | n/a |
| Dữ liệu, access policy, thiết lập mã hóa | Khách hàng | Khách hàng | Khách hàng | Khách hàng |

> **Mẹo thi:** "Ai vá guest OS trên EC2 instance?" → **khách hàng**. "Ai vá database engine trên Amazon RDS?" → **AWS**. "Ai chịu trách nhiệm dữ liệu lưu trong S3?" → luôn là **khách hàng**.

### Shared controls

Một số control áp dụng cho cả hai bên, mỗi bên trong phạm vi của mình:

- **Patch management:** AWS vá hạ tầng; bạn vá guest OS và ứng dụng.
- **Configuration management:** AWS cấu hình thiết bị hạ tầng; bạn cấu hình OS, database và ứng dụng.
- **Awareness and training:** AWS đào tạo nhân viên AWS; bạn đào tạo nhân viên của bạn.

Ngoài ra có **customer-specific controls**, hoàn toàn là của bạn, ví dụ định tuyến hoặc phân vùng dữ liệu vào các môi trường bảo mật riêng.

Và có một nhóm control được **kế thừa hoàn toàn** từ AWS: **physical and environmental controls**. Bạn không cần (và cũng không thể) tự đi audit sàn data center của AWS.

---

## Compliance: tìm giấy tờ ở đâu

### AWS Artifact

**AWS Artifact** là cổng tự phục vụ cho các tài liệu security và compliance của AWS. Nó có hai phần:

- **Reports:** báo cáo audit và chứng nhận của chính AWS, như báo cáo **SOC**, chứng nhận **ISO** và attestation **PCI DSS**. Bạn tải về và đưa cho auditor hoặc cơ quan quản lý.
- **Agreements:** xem, chấp nhận và theo dõi các thỏa thuận với AWS cho một account hoặc cả organization. Ví dụ kinh điển là **Business Associate Addendum (BAA)** cho tổ chức chịu sự điều chỉnh của HIPAA.

Tài liệu và agreement trên Artifact **miễn phí**.

> **Mẹo thi:** "Auditor yêu cầu báo cáo SOC 2 của AWS" hoặc "tải báo cáo compliance của AWS ở đâu?" → **AWS Artifact**. Lần nào cũng vậy.

Trong các dự án ngân hàng, đây là việc thường ngày. Team rủi ro của ngân hàng yêu cầu báo cáo audit của nhà cung cấp trong quá trình thẩm định vendor, và câu trả lời là tải về từ Artifact. Các báo cáo đó chứng minh phần của AWS. Control của chính bạn vẫn cần bằng chứng của chính bạn.

### Compliance program khác nhau theo địa lý, ngành và service

- AWS tham gia nhiều **compliance program**: toàn cầu (ISO 27001, SOC), theo ngành (PCI DSS cho thanh toán thẻ, HIPAA cho y tế) và theo khu vực hoặc quốc gia.
- **Không phải service nào cũng nằm trong phạm vi của mọi program.** AWS công bố danh sách "Services in Scope by Compliance Program". Nếu workload phải tuân thủ PCI DSS, hãy kiểm tra từng service bạn dùng có nằm trong phạm vi không.
- **Data residency:** bạn chọn các AWS Region nơi lưu nội dung của mình. AWS cam kết không di chuyển hay sao chép nội dung của bạn ra ngoài các Region đã chọn nếu không có sự đồng ý của bạn, trừ khi cần để cung cấp service bạn đã khởi tạo hoặc để tuân thủ pháp luật. Điều này rất quan trọng với các cơ quan quản lý yêu cầu dữ liệu phải ở trong nước.
- Dùng nhà cung cấp đạt chuẩn **không tự động làm workload của bạn đạt chuẩn**. Compliance cũng là trách nhiệm chung.

---

## Governance và audit: ba service ai cũng nhầm

| Service | Trả lời câu hỏi | Hãy nghĩ nó như |
|---------|-----------------|-----------------|
| **AWS CloudTrail** | **Ai** làm **gì**, **khi nào**, từ **đâu**? (API call và thao tác trên console) | Nhật ký audit / camera an ninh |
| **Amazon CloudWatch** | Hệ thống của tôi chạy **thế nào**? (metric, log, alarm) | Máy đo sức khỏe |
| **AWS Config** | Cấu hình tài nguyên của tôi **ra sao**, đã **thay đổi** thế nào, và có **tuân thủ** không? | Lịch sử cấu hình và bộ kiểm tra compliance |

> **Mẹo thi:** "User nào đã xóa S3 bucket?" → **CloudTrail**. "Cảnh báo khi CPU vượt 80%" → **CloudWatch**. "Kiểm tra mọi EBS volume đều được mã hóa, và xem một security group đã thay đổi thế nào theo thời gian" → **AWS Config**.

### AWS CloudTrail

- Ghi lại hành động của user, role và AWS service dưới dạng **event**, dù đến từ console, CLI, SDK hay API.
- **Event history** bật sẵn mặc định, hiển thị **90 ngày gần nhất** của management event theo từng Region, không tính phí CloudTrail.
- Muốn lưu lâu hơn, tạo một **trail** để đẩy event vào **S3 bucket** (có thể thêm CloudWatch Logs và EventBridge). Một trail có thể bao trùm mọi account trong organization.

Một pattern phổ biến, và cũng là điều hầu hết auditor ngân hàng mong đợi: một organization trail ghi event của mọi account vào một log archive account riêng, được khóa chặt.

### AWS Config

- Ghi lại cấu hình tài nguyên và giữ **lịch sử** thay đổi.
- **Config rules** đánh giá tài nguyên theo thiết lập mong muốn và đánh dấu cái nào không tuân thủ. Bạn có thể gắn **remediation**.
- **Conformance packs** gói các rule thành một đơn vị triển khai, với template gắn với các framework như PCI DSS, HIPAA và NIST.
- **Aggregator** gom dữ liệu cấu hình và compliance từ nhiều account và Region về một chỗ.

> **Lưu ý:** **AWS Audit Manager**, service tự động thu thập bằng chứng audit, không còn mở cho khách hàng mới và đang ở chế độ maintenance. AWS hiện hướng khách hàng sang AWS Config conformance packs và các service liên quan để quản lý compliance. Bạn vẫn có thể gặp nó trong các đề luyện cũ.

### Access reports

Exam guide có nhắc "reporting with access reports". Trong IAM:

- **IAM credential report** là file CSV liệt kê mọi IAM user và trạng thái credential của họ: password, access key (kèm ngày dùng gần nhất), MFA và certificate. Hữu ích cho audit và tìm credential không dùng tới.
- **Last accessed information** trong IAM cho biết user, role hoặc policy dùng từng service lần cuối khi nào, giúp bạn gỡ quyền không ai dùng (least privilege).

---

## Governance nhiều account

### AWS Organizations

**AWS Organizations** cho phép quản lý tập trung nhiều AWS account.

- Một **management account** và nhiều **member account**, nhóm vào các **organizational unit (OU)** như Security, Production và Sandbox.
- **Consolidated billing:** một hóa đơn cho mọi account, gộp mức sử dụng để hưởng giá theo khối lượng (chi tiết ở Phần 10).
- **Service control policies (SCPs)** đặt **quyền tối đa** cho IAM user và role trong member account.

Những điều đề thi thích hỏi về SCP:

- SCP **không cấp** quyền. Nó chỉ đặt giới hạn (guardrail). User vẫn cần IAM policy cho phép hành động đó.
- SCP ảnh hưởng mọi user và role trong member account, **kể cả root user** của các account đó.
- SCP **không ảnh hưởng management account**.
- Quyền thực tế là phần giao giữa những gì SCP cho phép và những gì IAM policy cho phép.

Organizations còn có **resource control policies (RCPs)**, đặt quyền tối đa trên *tài nguyên* trong member account thay vì trên danh tính.

### AWS Control Tower

**AWS Control Tower** thiết lập và quản trị một môi trường nhiều account an toàn theo best practice. Nó xây trên nền Organizations chứ không thay thế.

- **Landing zone:** một môi trường nhiều account dựng sẵn, theo chuẩn well-architected.
- **Controls** (còn gọi là guardrail): **preventive** (chặn hành động), **detective** (phát hiện tài nguyên không tuân thủ) và **proactive** (kiểm tra tài nguyên trước khi được tạo).
- **Account Factory:** template để tạo account mới với thiết lập đã được duyệt.
- **Dashboard:** góc nhìn tập trung về account, control đang bật và tài nguyên không tuân thủ.

> **Mẹo thi:** "Dựng nhanh môi trường nhiều account mới theo best practice của AWS" → **Control Tower**. "Giới hạn service mà member account được dùng" → **SCP trong AWS Organizations**.

---

## Mã hóa

Đề thi muốn bạn biết hai trạng thái của dữ liệu và các service chính.

| | Mã hóa **at rest** | Mã hóa **in transit** |
|---|---|---|
| Bảo vệ | Dữ liệu lưu trên đĩa (S3, EBS, RDS, DynamoDB...) | Dữ liệu di chuyển qua mạng |
| Cơ chế điển hình | Key quản lý trong **AWS KMS** | **TLS** (HTTPS), VPN tunnel |
| Ví dụ | Mã hóa database RDS và các bản backup | HTTPS giữa người dùng và load balancer |

### AWS Key Management Service (AWS KMS)

- Tạo và kiểm soát **khóa mã hóa** dùng để mã hóa dữ liệu, tích hợp với hầu hết AWS service.
- Key được bảo vệ bởi **hardware security module (HSM) đạt chuẩn FIPS 140-3** và không bao giờ rời KMS ở dạng chưa mã hóa.
- Quyền truy cập được kiểm soát bằng **key policy**, và việc dùng key có thể audit trong CloudTrail.
- Ba loại key:

| Loại key | Ai quản lý | Rotation |
|----------|------------|----------|
| **Customer managed key** | Bạn tạo và kiểm soát (policy, bật/tắt, xóa) | Tự động rotate tùy chọn |
| **AWS managed key** | Được AWS service tạo trong account của bạn thay bạn (loại legacy, không còn được tạo cho service mới) | Tự động, hằng năm |
| **AWS owned key** | AWS sở hữu và quản lý, dùng cho nhiều account, không hiện trong account của bạn | Tùy service |

### Các service liên quan

- **AWS CloudHSM:** HSM chuyên dụng, single-tenant, do **bạn** quản lý. Chọn khi quy định yêu cầu bạn kiểm soát HSM độc quyền. Ngoài trường hợp đó, KMS là đáp án mặc định.
- **AWS Certificate Manager (ACM):** cấp và quản lý **chứng chỉ SSL/TLS** cho mã hóa in transit, và tự gia hạn cho chứng chỉ dùng với các service tích hợp như load balancer và CloudFront.

> **Mẹo thi:** "Tạo và quản lý khóa mã hóa" → **KMS**. "Phần cứng chuyên dụng cho key, khách hàng toàn quyền kiểm soát" → **CloudHSM**. "Chứng chỉ HTTPS" → **ACM**.

---

## Câu hỏi luyện tập

**1.** Theo shared responsibility model, việc nào là trách nhiệm của khách hàng khi dùng Amazon EC2?
- A. Vá hypervisor
- B. Thay ổ cứng hỏng
- C. Vá guest operating system
- D. An ninh vật lý của data center

**2.** Một auditor bên ngoài cần báo cáo SOC mới nhất và attestation PCI DSS của AWS. Công ty nên lấy ở đâu?
- A. AWS Config
- B. AWS Artifact
- C. AWS CloudTrail
- D. AWS Trusted Advisor

**3.** Team security cần biết IAM user nào đã terminate một EC2 instance production hôm qua. Service nào cung cấp thông tin này?
- A. Amazon CloudWatch
- B. AWS Config
- C. AWS CloudTrail
- D. AWS Organizations

**4.** Một công ty muốn đảm bảo không account nào trong organization, ngoại trừ management account, được dùng service nằm ngoài danh sách đã duyệt. Nên dùng gì?
- A. IAM credential report
- B. Service control policies (SCPs)
- C. AWS Artifact agreements
- D. Security groups

**5.** Trách nhiệm nào chuyển từ khách hàng sang AWS khi công ty chuyển database tự quản trên EC2 sang Amazon RDS?
- A. Quản lý quyền của database user
- B. Vá database engine và operating system
- C. Phân loại dữ liệu lưu trong database
- D. Cấu hình mạng nào được truy cập database

**6.** Một công ty phải liên tục kiểm tra mọi S3 bucket đều chặn public access và lưu lịch sử thay đổi cấu hình cho auditor. Service nào phù hợp nhất?
- A. AWS Config
- B. Amazon CloudWatch
- C. AWS Certificate Manager
- D. AWS KMS

<details>
<summary>Đáp án</summary>

1. **C.** Trên EC2, khách hàng sở hữu guest OS. Hypervisor, phần cứng và cơ sở vật chất là việc của AWS.
2. **B.** AWS Artifact là nơi tải báo cáo compliance của AWS như SOC và PCI DSS.
3. **C.** CloudTrail ghi lại ai gọi API nào và khi nào. CloudWatch dành cho metric và log, Config dành cho trạng thái cấu hình.
4. **B.** SCP đặt quyền tối đa cho member account. SCP không áp dụng cho management account, đúng với yêu cầu.
5. **B.** Với RDS, AWS vá OS và database engine. Phân loại dữ liệu, database user và truy cập mạng vẫn thuộc về khách hàng.
6. **A.** AWS Config rules kiểm tra tuân thủ cấu hình, và Config lưu lịch sử cấu hình.

</details>

---

## Ghi nhớ

- **AWS: security OF the cloud. Khách hàng: security IN the cloud.** Ranh giới dịch dần về phía AWS khi service càng được quản lý sẵn (EC2 → RDS → Lambda/S3).
- Dữ liệu, quyền truy cập và lựa chọn mã hóa **luôn** là trách nhiệm của khách hàng.
- Báo cáo compliance → **AWS Artifact** (miễn phí). Phạm vi compliance khác nhau theo service và Region.
- **CloudTrail** = ai làm gì. **CloudWatch** = hiệu năng và alarm. **Config** = lịch sử cấu hình và compliance.
- **Organizations + SCP** đặt guardrail trên nhiều account; SCP không bao giờ cấp quyền và không ảnh hưởng management account. **Control Tower** dựng landing zone có quản trị.
- Mã hóa at rest → **KMS** (hoặc **CloudHSM** khi cần HSM chuyên dụng). In transit → **TLS** với chứng chỉ **ACM**.

**Phần 5:** IAM và các security service của AWS: best practice cho root user, user, group, role và policy, MFA, IAM Identity Center, và các service như GuardDuty, Inspector, Shield và WAF.

## Tài liệu tham khảo

- [AWS Shared Responsibility Model](https://aws.amazon.com/compliance/shared-responsibility-model/)
- [What is AWS Artifact?](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html)
- [Service control policies (SCPs), AWS Organizations User Guide](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html)
- [What is AWS CloudTrail?](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html)
