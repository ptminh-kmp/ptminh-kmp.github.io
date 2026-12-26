---
title: "AWS CLF-C02 Phần 5: IAM và dịch vụ bảo mật"
description: "Quy tắc cho root user, IAM user, group, role, policy, MFA, và cách phân biệt GuardDuty, Inspector, Macie, Shield, WAF cho kỳ thi CLF-C02."
published: 2027-01-02T01:00:00.000Z
draft: true
pubDate: 2027-01-02T01:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-05-iam-security-services-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - iam
  - security
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 5
  total: 10
---

Phần 4 đã vạch ranh giới giữa phần AWS bảo vệ và phần bạn phải tự bảo vệ. Phần này nói về các công cụ bạn dùng ở phía của mình. Chúng ta vẫn ở Domain 2, **Security and Compliance** (30% đề, domain lớn thứ hai), và xem hai mảng: **identity** (ai được làm gì) và các **dịch vụ bảo mật** dùng để phát hiện và chặn mối đe dọa.

Có rất nhiều dịch vụ bảo mật với tên na ná nhau. Mẹo cho kỳ thi là nhớ một câu ngắn cho mỗi dịch vụ và từ khóa dẫn tới nó.

---

## Root user

Khi tạo một AWS account, bạn có một identity duy nhất có toàn quyền với mọi thứ: **root user**. Root user đăng nhập bằng email và mật khẩu dùng lúc tạo account.

Hướng dẫn của AWS rất đơn giản: **không dùng root user cho công việc hằng ngày.** Chỉ dùng cho vài tác vụ bắt buộc, sau đó cất kỹ.

**Best practice cho root user** (theo tài liệu IAM):

- Dùng mật khẩu mạnh và bảo vệ cẩn thận.
- Bật **MFA** cho root user.
- **Không tạo access key** cho root user.
- Dùng địa chỉ email nhóm cho root user, không dùng hộp thư của một cá nhân.
- Giới hạn quyền truy cập vào các cơ chế khôi phục account, và giám sát hoạt động của root user.
- Tạo một identity quản trị (AWS khuyến nghị tạo trong IAM Identity Center) để làm việc hằng ngày.

**Những tác vụ chỉ root user làm được** (ví dụ hay gặp trong đề):

| Tác vụ | Vì sao chỉ root làm được |
|--------|--------------------------|
| Đổi cài đặt account như email hoặc mật khẩu của root | Identity ở cấp account |
| Đóng AWS account | Hành động cấp account, không đảo ngược được |
| Khôi phục quyền cho IAM user khi admin lỡ khóa tất cả mọi người | Đường khôi phục |
| Bật quyền truy cập IAM vào Billing and Cost Management console | Billing mặc định chỉ root truy cập |
| Đăng ký làm người bán trên EC2 Reserved Instance Marketplace | Hành động thương mại cấp account |
| Cấu hình MFA delete cho S3 bucket | Chống xóa nhầm |

> **Mẹo thi:** câu hỏi "tác vụ nào cần root user?" thì tìm các hành động cấp account (đóng account, đổi cài đặt account, quyền truy cập billing). Tạo EC2 instance hay tạo IAM user không cần root.

Trong các dự án ngân hàng, root user của mỗi account production nên được coi như chìa khóa két sắt: thông tin đăng nhập do một nhóm nhỏ giữ, MFA luôn bật, và mọi lần đăng nhập bằng root đều phát cảnh báo.

---

## Các thành phần cơ bản của IAM

**AWS Identity and Access Management (IAM)** kiểm soát ai được xác thực (đã đăng nhập) và được phân quyền (có permission) để dùng tài nguyên AWS. IAM là dịch vụ global, không gắn với Region nào, và không tính thêm phí.

| Khái niệm | Là gì | Dùng điển hình |
|-----------|-------|----------------|
| **IAM user** | Identity dài hạn cho một người hoặc một ứng dụng, có mật khẩu và/hoặc access key | Hệ thống cũ, tài khoản khẩn cấp (break-glass) |
| **IAM group** | Tập hợp các IAM user. Gắn policy một lần, mọi thành viên đều nhận | "Developers", "Auditors" |
| **IAM role** | Identity có permission nhưng **không có credential dài hạn**. Ai assume role sẽ nhận credential tạm thời | EC2 instance, Lambda function, truy cập cross-account, federated user |
| **IAM policy** | Tài liệu JSON cho phép hoặc từ chối các action trên tài nguyên | Gắn vào user, group hoặc role |

Một vài quy tắc hay xuất hiện trong đề:

- Group chỉ chứa user. Group không chứa được group khác.
- Một **Deny** tường minh trong bất kỳ policy nào luôn thắng Allow.
- Mặc định, IAM user mới **không có permission nào**.
- Khi một dịch vụ AWS (ví dụ EC2) cần gọi dịch vụ khác (ví dụ S3), hãy cấp cho nó một **role**, đừng bao giờ hard-code access key.

### Các loại policy nên biết

- **Identity-based policy:** gắn vào user, group hoặc role.
- **Resource-based policy:** gắn vào tài nguyên, ví dụ S3 bucket policy.
- **AWS managed policy:** do AWS soạn sẵn (ví dụ `ReadOnlyAccess`).
- **Customer managed policy:** do bạn viết, dùng lại được cho nhiều identity.
- **Service control policy (SCP):** đặt giới hạn permission tối đa cho các account trong AWS Organizations (đã nói ở Phần 4).

### Least privilege

**Nguyên tắc least privilege** nghĩa là chỉ cấp đúng permission cần cho tác vụ, không hơn. Bắt đầu nhỏ và thêm dần khi cần. IAM Access Analyzer giúp tìm quyền không dùng tới và tinh chỉnh policy.

### MFA

**Multi-factor authentication** thêm một yếu tố thứ hai ngoài mật khẩu, ví dụ passkey, security key hoặc ứng dụng authenticator. Trong đề, MFA là đáp án cho "thêm một lớp bảo vệ khi đăng nhập".

### Access key và mật khẩu

- **Mật khẩu:** để đăng nhập AWS Management Console.
- **Access key ID + secret access key:** để truy cập bằng chương trình qua CLI, SDK hoặc API. Hãy coi chúng như mật khẩu, xoay vòng định kỳ, và ưu tiên credential tạm thời từ role.

---

## IAM Identity Center

**AWS IAM Identity Center** (kế nhiệm AWS Single Sign-On) cho nhân viên **một lần đăng nhập để vào nhiều AWS account và ứng dụng doanh nghiệp**. Nó có thể dùng thư mục user riêng hoặc kết nối với identity provider sẵn có như Microsoft Active Directory hay Okta.

Nhận ra nó trong đề qua các cụm: "nhiều AWS account", "single sign-on", "workforce identity", "dùng thư mục người dùng sẵn có của công ty".

Đừng nhầm với **Amazon Cognito**, dịch vụ lo đăng ký và đăng nhập cho **khách hàng dùng app của bạn** (người dùng web và mobile), không phải nhân viên.

| Nhu cầu | Dịch vụ |
|---------|---------|
| Nhân viên đăng nhập một lần vào nhiều AWS account | IAM Identity Center |
| Người dùng cuối của app đăng ký và đăng nhập | Amazon Cognito |
| Microsoft Active Directory được quản lý trên AWS | AWS Directory Service |
| Phân quyền chi tiết trong một account | IAM policy và role |

---

## Bí mật: Secrets Manager

**AWS Secrets Manager** lưu các secret như mật khẩu database, API key và OAuth token, và có thể **tự động xoay vòng (rotate)** chúng (ví dụ credential của Amazon RDS). Ứng dụng lấy secret lúc chạy thay vì để trong code hay file cấu hình.

AWS Systems Manager **Parameter Store** cũng lưu được giá trị cấu hình và secure string. Từ khóa trong đề dẫn tới Secrets Manager là **tự động rotate**.

Trong công việc tích hợp, đây là nơi nên chứa connection string của các adapter core banking và API key của đối tác, tuyệt đối không nằm trong container image hay Git repository.

---

## Bản đồ dịch vụ bảo mật

Đây là bảng cần học thuộc. Mỗi dịch vụ một dòng, kèm từ khóa thường để lộ đáp án.

| Dịch vụ | Làm gì | Từ khóa trong đề |
|---------|--------|------------------|
| **AWS Shield** | Bảo vệ DDoS được quản lý. **Shield Standard** tự động cho mọi khách hàng, không tính thêm phí. **Shield Advanced** có phí, thêm lớp bảo vệ, Shield Response Team (SRT) và DDoS cost protection | "DDoS" |
| **AWS WAF** | Web application firewall. Lọc request HTTP(S) ở layer 7 cho CloudFront, Application Load Balancer, API Gateway và nhiều dịch vụ khác | "SQL injection", "cross-site scripting", "chặn IP hoặc quốc gia", "rate limiting" |
| **AWS Firewall Manager** | Quản lý tập trung rule WAF, Shield Advanced, security group, Network Firewall và hơn nữa trên nhiều account trong AWS Organizations | "quản lý tập trung firewall rule cho nhiều account" |
| **AWS Network Firewall** | Network firewall được quản lý cho VPC | "lọc traffic ở biên VPC" |
| **Amazon GuardDuty** | Phát hiện mối đe dọa. Liên tục giám sát hoạt động độc hại và hành vi bất thường trong account, workload và dữ liệu S3 | "threat detection", "hoạt động độc hại", "instance bị xâm nhập" |
| **Amazon Inspector** | Quản lý lỗ hổng tự động. Quét EC2 instance, container image trong Amazon ECR và Lambda function để tìm lỗ hổng phần mềm và việc mở mạng ngoài ý muốn | "vulnerability", "CVE", "patch" |
| **Amazon Macie** | Phát hiện **dữ liệu nhạy cảm** (như PII) trong **Amazon S3** bằng machine learning và pattern matching | "PII trong S3", "dữ liệu nhạy cảm" |
| **AWS Security Hub** | Một nơi để xem và ưu tiên các vấn đề bảo mật. Kết hợp tín hiệu từ GuardDuty, Inspector, Macie và Security Hub CSPM | "một chỗ xem mọi finding", "ưu tiên" |
| **AWS Security Hub CSPM** | Cloud security posture management: kiểm tra tự động theo best practice và các chuẩn như CIS, PCI DSS (năng lực này trước đây gọi đơn giản là "Security Hub") | "kiểm tra best practice bảo mật", "điểm posture" |
| **Amazon Detective** | Phân tích và điều tra để tìm **nguyên nhân gốc (root cause)** của các finding bảo mật | "điều tra", "root cause" |
| **AWS Secrets Manager** | Lưu và rotate secret | "rotate credential database" |

> **Ghi chú về tên gọi:** AWS hiện có **AWS Security Hub** mới, hợp nhất, còn dịch vụ posture ban đầu được đổi tên thành **AWS Security Hub CSPM**. Với kỳ thi, "Security Hub" vẫn là nơi tập trung finding và kiểm tra posture bảo mật.

### Những cặp hay nhầm

- **GuardDuty và Inspector:** GuardDuty theo dõi **mối đe dọa đang diễn ra** (API call đáng ngờ, traffic đào coin). Inspector tìm **điểm yếu** trong phần mềm (lỗ hổng đã biết). Threat khác vulnerability.
- **GuardDuty và Detective:** GuardDuty **tạo ra** finding. Detective giúp bạn **điều tra** finding đó.
- **Macie và Inspector:** Macie lo về **dữ liệu** trong S3. Inspector lo về **phần mềm** trên compute.
- **WAF và Shield:** WAF lọc **request web độc hại** theo rule. Shield chống **lũ DDoS**. Hai dịch vụ bổ trợ nhau.
- **Security Hub và GuardDuty:** GuardDuty tạo finding. Security Hub gom finding từ nhiều dịch vụ về một chỗ.

---

## Security group và network ACL

Cả hai đều lọc traffic mạng trong VPC, nhưng ở hai cấp khác nhau.

| | Security group | Network ACL (NACL) |
|---|----------------|---------------------|
| Áp dụng cho | Network interface của instance (cấp tài nguyên) | Subnet |
| Trạng thái | **Stateful**: traffic trả về tự động được cho phép | **Stateless**: traffic trả về cần rule riêng |
| Rule | Chỉ có **Allow** | Có cả **Allow và Deny** |
| Cách đánh giá | Mọi rule được xét cùng lúc | Xét theo thứ tự số, rule khớp đầu tiên được áp dụng |
| Mặc định (tự tạo) | Security group mới: chặn mọi inbound, cho phép mọi outbound | NACL tự tạo: chặn tất cả cho đến khi bạn thêm rule |

> **Mẹo thi:** "chặn một địa chỉ IP cụ thể" ở cấp mạng là **NACL** (hoặc WAF ở tầng web), vì security group không có deny.

Nhớ lại shared responsibility model: cấu hình security group và NACL là việc **của bạn**.

---

## Câu hỏi luyện tập

**1.** Một công ty vừa tạo AWS account mới. Việc đầu tiên nên làm với root user là gì?
- A. Tạo access key cho root user để dùng với CLI
- B. Bật MFA cho root user và tạo một identity quản trị để làm việc hằng ngày
- C. Chia sẻ mật khẩu root cho mọi admin
- D. Xóa root user

**2.** Một ứng dụng chạy trên Amazon EC2 cần đọc object từ một S3 bucket. Cách cấp quyền an toàn nhất là gì?
- A. Lưu access key của một IAM user trong file cấu hình của ứng dụng
- B. Dùng access key của root user
- C. Gắn IAM role có quyền S3 cần thiết vào instance
- D. Chuyển bucket sang public

**3.** Team bảo mật muốn tự động phát hiện số thẻ tín dụng và dữ liệu cá nhân khác lưu trong Amazon S3. Nên dùng dịch vụ nào?
- A. Amazon Inspector
- B. Amazon Macie
- C. Amazon GuardDuty
- D. AWS Shield

**4.** Dịch vụ nào liên tục phân tích hoạt động của account và mạng để phát hiện hành vi độc hại, ví dụ một EC2 instance liên lạc với server command-and-control đã biết?
- A. Amazon GuardDuty
- B. AWS WAF
- C. Amazon Detective
- D. AWS Secrets Manager

**5.** Một công ty cần chặn một địa chỉ IP độc hại tới mọi instance trong một subnet. Tính năng nào làm được việc này?
- A. Inbound rule của security group
- B. Deny rule của network ACL
- C. IAM policy
- D. AWS Shield Standard

**6.** Một công ty muốn nhân viên đăng nhập một lần và truy cập 20 AWS account với đúng quyền ở mỗi account. Dịch vụ nào phù hợp nhất?
- A. Amazon Cognito
- B. IAM user trong từng account
- C. AWS IAM Identity Center
- D. AWS Secrets Manager

**7.** Những việc nào sau đây là thực hành được khuyến nghị cho root user của AWS account? (Chọn HAI.)
- A. Tạo access key cho các script tự động
- B. Bật MFA
- C. Dùng nó để quản trị hằng ngày
- D. Chỉ dùng cho những tác vụ bắt buộc cần root
- E. Chia sẻ mật khẩu cho team vận hành

<details>
<summary>Đáp án</summary>

1. **B.** Bảo vệ root user bằng MFA và dùng identity khác cho việc hằng ngày. AWS khuyên không tạo access key cho root, và bạn không thể xóa root user.
2. **C.** Role cấp credential tạm thời, tự động xoay vòng. Key dài hạn trong file cấu hình là nguyên nhân rò rỉ rất phổ biến.
3. **B.** Macie phát hiện dữ liệu nhạy cảm trong S3. Inspector quét lỗ hổng phần mềm.
4. **A.** GuardDuty là dịch vụ phát hiện mối đe dọa. Detective dùng để điều tra finding sau đó.
5. **B.** NACL có deny rule ở cấp subnet. Security group chỉ có allow rule.
6. **C.** IAM Identity Center cung cấp single sign-on cho nhiều AWS account. Cognito dành cho người dùng cuối của ứng dụng.
7. **B và D.** Bảo vệ root user bằng MFA và chỉ dùng cho tác vụ bắt buộc root. AWS khuyên không tạo access key cho root, không dùng hằng ngày và không chia sẻ thông tin đăng nhập.

</details>

---

## Ghi nhớ

- Cất kỹ **root user**: bật MFA, không tạo access key, chỉ dùng cho tác vụ bắt buộc root.
- **User, group, role, policy**: role cấp credential tạm thời, là lựa chọn đúng cho dịch vụ AWS và truy cập cross-account.
- **Least privilege** và **MFA** là đáp án mặc định cho "làm sao truy cập an toàn hơn".
- **IAM Identity Center** cho single sign-on của nhân viên, **Cognito** cho người dùng app.
- Học dịch vụ bảo mật theo từ khóa: DDoS → Shield, khai thác web → WAF, mối đe dọa → GuardDuty, lỗ hổng → Inspector, PII trong S3 → Macie, root cause → Detective, một chỗ xem tất cả → Security Hub.
- **Security group** stateful và chỉ có allow. **NACL** stateless và có deny.

**Phần 6:** hạ tầng toàn cầu của AWS (Region, Availability Zone, edge location, Local Zone, Outposts) và các cách triển khai, kết nối tới AWS.

## Tài liệu tham khảo

- [AWS account root user (IAM User Guide)](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html)
- [Root user best practices for your AWS account](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html)
- [Overview of Amazon Web Services: Security, identity, and compliance](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/security-services.html)
- [What are AWS WAF, AWS Shield Advanced, and AWS Firewall Manager?](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html)
