---
title: "AWS Cloud Practitioner (CLF-C02) — Phần 3: Well-Architected Framework, chiến lược migration và kinh tế cloud"
description: "Sáu trụ cột Well-Architected, AWS Cloud Adoption Framework, 7 Rs của migration, các công cụ chuyển server và dữ liệu, và kinh tế cloud thực sự vận hành ra sao (TCO, chi phí cố định vs biến đổi, BYOL, rightsizing)."
published: 2026-12-26
pubDate: 2026-12-26T11:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-03-well-architected-migration-economics-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - well-architected
  - migration
  - cloud-economics
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 3
  total: 10
---

Phần 2 giải thích cloud là gì. Phần này khép lại Domain 1, **Cloud Concepts**, với ba chủ đề mà exam guide tách thành các task statement riêng:

- **1.2** Nguyên tắc thiết kế: AWS Well-Architected Framework.
- **1.3** Migration: AWS Cloud Adoption Framework (AWS CAF) và các chiến lược migration.
- **1.4** Kinh tế cloud: chi phí cố định vs biến đổi, licensing, rightsizing, economies of scale.

Đây là các câu hỏi "khái niệm". Hiếm khi cần chi tiết kỹ thuật sâu, nhưng bạn phải nối được từ khóa trong câu hỏi với đúng trụ cột, perspective hoặc chiến lược.

---

## AWS Well-Architected Framework

Well-Architected Framework là bộ best practice của AWS để thiết kế và vận hành workload trên cloud. Nó được chia thành **sáu trụ cột (pillar)**. Mỗi trụ cột có các nguyên tắc thiết kế và một bộ câu hỏi để bạn review workload.

| Pillar | Trọng tâm | Từ khóa gợi ý |
|--------|-----------|---------------|
| **Operational Excellence** | Vận hành, giám sát hệ thống và cải tiến quy trình liên tục | Tự động hóa thay đổi, infrastructure as code, thay đổi nhỏ và đảo ngược được, học từ sự cố, runbook |
| **Security** | Bảo vệ dữ liệu, hệ thống và tài sản | Least privilege, truy vết (traceability), mã hóa, bảo vệ dữ liệu in transit và at rest |
| **Reliability** | Phục hồi sau sự cố và đáp ứng nhu cầu | Tự động phục hồi, kiểm thử quy trình phục hồi, scale ngang, stop guessing capacity, multi-AZ |
| **Performance Efficiency** | Dùng tài nguyên compute hiệu quả khi nhu cầu và công nghệ thay đổi | Chọn đúng loại tài nguyên, go global in minutes, serverless, thử nghiệm thường xuyên hơn |
| **Cost Optimization** | Mang lại giá trị kinh doanh với mức giá thấp nhất | Chỉ trả cho phần dùng, đo hiệu quả, ngừng chi cho vận hành data center, phân tích chi tiêu |
| **Sustainability** | Giảm tác động môi trường khi chạy workload | Tối đa utilization, dùng managed service, giảm tác động phía downstream, hiểu rõ footprint của mình |

> **Mẹo thi:** danh sách pillar trong exam guide đúng là sáu cái này. Tài liệu cũ chỉ có năm, vì **Sustainability** được thêm sau. Đáp án nào thiếu Sustainability là đã lỗi thời.

### Các pillar dễ nhầm

Đề thi rất thích kiểm tra ranh giới giữa các pillar:

- **Reliability vs Performance Efficiency.** "Hệ thống phải tự phục hồi khi một instance hỏng" là Reliability. "Chọn instance type phù hợp nhất với workload" là Performance Efficiency.
- **Cost Optimization vs Sustainability.** Cả hai đều thích utilization cao. Nếu câu hỏi nói về tiền, đó là Cost Optimization. Nếu nói về năng lượng, carbon hay tác động môi trường, đó là Sustainability.
- **Operational Excellence vs Reliability.** "Thay đổi thường xuyên, nhỏ, đảo ngược được" và "lường trước sự cố bằng game day" thuộc Operational Excellence. "Tự động phục hồi sau sự cố" thuộc Reliability.
- **Security** là dễ nhất: bất cứ thứ gì về danh tính, phân quyền, mã hóa hay audit trail.

### AWS Well-Architected Tool

**AWS Well-Architected Tool** là một service trong console, nơi bạn khai báo workload, trả lời các câu hỏi theo từng pillar và nhận danh sách rủi ro mức cao, mức trung bình kèm kế hoạch cải thiện. Bản thân tool **không tính thêm phí**; bạn chỉ trả cho tài nguyên AWS mình chạy.

AWS cũng phát hành các **lens**, mở rộng framework với câu hỏi bổ sung cho một ngành hoặc công nghệ cụ thể. Trong các ngành bị quản lý chặt như ngân hàng, chạy một buổi lens review trước go-live là cách rẻ để tìm ra lỗ hổng trước khi auditor tìm ra.

---

## Migration: AWS Cloud Adoption Framework (AWS CAF)

Well-Architected Framework nói về *workload*. **AWS CAF** nói về *tổ chức*: doanh nghiệp chuẩn bị con người, quy trình và công nghệ thế nào để áp dụng cloud thành công.

### Kết quả kinh doanh

Exam guide liệt kê các lợi ích mà AWS CAF giúp bạn đạt được. Hãy nhớ bốn điều này:

- **Reduced business risk** (giảm rủi ro kinh doanh)
- **Improved environmental, social and governance (ESG) performance** (cải thiện ESG)
- **Increased revenue** (tăng doanh thu)
- **Increased operational efficiency** (tăng hiệu quả vận hành)

### Sáu perspective

AWS CAF nhóm các năng lực thành sáu perspective. Ba cái đầu thiên về kinh doanh, ba cái sau thiên về kỹ thuật.

| Perspective | Quan tâm đến | Stakeholder điển hình |
|-------------|--------------|-----------------------|
| **Business** | Đảm bảo đầu tư cloud phục vụ mục tiêu và kết quả kinh doanh | CEO, CFO, COO, người phụ trách chiến lược |
| **People** | Văn hóa, cơ cấu tổ chức, lãnh đạo, kỹ năng và đào tạo | HR, quản lý nhân sự |
| **Governance** | Điều phối các sáng kiến cloud để tối đa lợi ích và giảm rủi ro; quản lý chương trình, chi phí và rủi ro | CIO, program manager, người phụ trách rủi ro |
| **Platform** | Xây dựng nền tảng hybrid cloud có khả năng mở rộng; kiến trúc và kỹ thuật | CTO, architect, engineer |
| **Security** | Tính bảo mật, toàn vẹn và sẵn sàng của dữ liệu và workload | CISO, team security |
| **Operations** | Đảm bảo dịch vụ cloud đáp ứng đúng mức doanh nghiệp cần | IT operations, SRE, quản lý support |

> **Mẹo thi:** "nhân viên cần kỹ năng mới" hoặc "change management" → **People**. "Quản lý chi phí và rủi ro cloud trên nhiều chương trình" → **Governance**. "Thiết kế kiến trúc" → **Platform**.

### Bốn giai đoạn của hành trình

AWS CAF mô tả một hành trình lặp lại:

1. **Envision:** xác định và ưu tiên các cơ hội chuyển đổi gắn với kết quả kinh doanh.
2. **Align:** tìm khoảng trống năng lực trên sáu perspective và thống nhất các stakeholder.
3. **Launch:** triển khai các sáng kiến pilot trên production và chứng minh giá trị từng bước.
4. **Scale:** mở rộng các pilot thành công đến quy mô mong muốn và duy trì lợi ích.

---

## 7 Rs của migration

Khi lên kế hoạch migration, mỗi ứng dụng được gán một chiến lược. AWS Prescriptive Guidance gọi tên bảy chiến lược:

| Chiến lược | Ý nghĩa | Biệt danh / ví dụ |
|------------|---------|-------------------|
| **Retire** | Ngừng hoặc lưu trữ ứng dụng | "Không ai dùng report server này nữa" |
| **Retain** | Giữ ở môi trường nguồn lúc này, có thể xem lại sau | Core banking trên mainframe chưa sẵn sàng di chuyển |
| **Rehost** | Chuyển lên AWS không thay đổi gì | **Lift and shift** lên EC2 |
| **Relocate** | Chuyển sang phiên bản cloud của cùng nền tảng, hoặc sang VPC, Region, account khác, không viết lại | Chuyển nguyên trạng một môi trường chạy VMware |
| **Repurchase** | Thay bằng sản phẩm khác, thường là SaaS | **Drop and shop**: CRM on-premises → CRM SaaS |
| **Replatform** | Chuyển kèm một chút tối ưu, không đổi kiến trúc lõi | **Lift, tinker and shift**: database tự quản → Amazon RDS |
| **Refactor / re-architect** | Thay đổi kiến trúc để dùng tính năng cloud-native | Monolith → microservices với Lambda và container |

Công sức và lợi ích đều tăng dần từ Rehost đến Refactor. Một đợt migration lớn thường trộn cả bảy.

> **Mẹo thi:** "migration nhanh nhất, thay đổi tối thiểu" → **Rehost**. "Chuyển database sang managed service nhưng giữ nguyên app" → **Replatform**. "Cần tăng agility và khả năng mở rộng bằng tính năng cloud-native" → **Refactor**.

---

## Công cụ hỗ trợ migration

Bạn không cần biết chi tiết cấu hình, chỉ cần biết công cụ nào hợp với việc nào.

| Nhu cầu | Service | Ghi chú |
|---------|---------|---------|
| Lập business case và ước tính TCO | **Migration Evaluator** | Phân tích inventory on-premises và mô phỏng EC2 đã rightsize cùng các phương án license. Không tính phí |
| Discover, đánh giá, lập kế hoạch và chạy migration với AI agent | **AWS Transform** | Nơi hiện tại cho việc đánh giá và lập kế hoạch migration |
| Rehost server (lift and shift) | **AWS Transform MGN** | Tên cũ là **AWS Application Migration Service (MGN)**. Replicate liên tục server nguồn lên AWS, sau đó bạn cutover |
| Migrate database | **AWS Database Migration Service (AWS DMS)** | Database nguồn vẫn hoạt động trong lúc migrate. Hỗ trợ chuyển cùng engine và khác engine, cùng với replication liên tục để giữ nguồn và đích đồng bộ |
| Chuyển đổi schema sang engine mới | **DMS Schema Conversion** / **AWS Schema Conversion Tool (AWS SCT)** | Dùng cho migration khác engine, ví dụ Oracle → Amazon Aurora PostgreSQL |
| Chuyển file và object qua mạng | **AWS DataSync** | Chuyển dữ liệu giữa storage on-premises (NFS, SMB, HDFS, object storage), cloud khác và storage của AWS |
| Chuyển dữ liệu offline quy mô lớn | **AWS Data Transfer Terminals** | Đặt lịch tại một cơ sở của AWS và upload từ thiết bị lưu trữ của chính bạn |
| Import VM image | **VM Import/Export** | Đưa image máy ảo có sẵn vào EC2 |

> **Mẹo thi về DMS:** "migrate database với downtime tối thiểu" hoặc "database replication" → **AWS DMS**. Nếu engine khác nhau, thêm **schema conversion**.

> **Lưu ý về tài liệu cũ:** nhiều khóa học và đề luyện vẫn dùng **AWS Snowball Edge** (Snow Family) làm đáp án cho "chuyển hàng petabyte offline khi mạng quá chậm". AWS không còn cung cấp thiết bị Snow Family cho khách hàng mới; khách hàng hiện tại vẫn dùng tiếp được. Nếu câu hỏi vẫn nhắc Snowball, hãy hiểu đó là phương án chuyển dữ liệu vật lý, offline. Tương tự, **AWS Migration Hub** và **AWS Application Discovery Service** đã đóng với khách hàng mới, và AWS hướng sang **AWS Transform**.

---

## Kinh tế cloud

### Chi phí cố định vs biến đổi

| | On-premises | AWS Cloud |
|---|-------------|-----------|
| Mô hình chi tiêu | **Cố định**, chủ yếu là **CapEx**: mua phần cứng trước rồi khấu hao | **Biến đổi**, chủ yếu là **OpEx**: dùng bao nhiêu trả bấy nhiêu |
| Capacity | Tính theo mức cao điểm, thường nhàn rỗi | Scale theo nhu cầu |
| Rủi ro | Bạn sở hữu cả phần capacity không dùng | Ngừng dùng là ngừng trả tiền |

### On-premises thực sự tốn những gì

Đề thi muốn bạn biết giá server chỉ là một phần hóa đơn. Chi phí on-premises gồm:

- **Phần cứng:** server, storage, thiết bị mạng, và chu kỳ thay thế.
- **Cơ sở vật chất:** mặt bằng data center, điện, làm mát, an ninh vật lý.
- **License phần mềm** và hợp đồng support.
- **Con người:** nhân sự lắp đặt, vá lỗi, giám sát và bảo trì.
- **Chi phí cơ hội:** thời gian dành cho hạ tầng thay vì sản phẩm.

So sánh tất cả những khoản này với chi phí cloud gọi là phân tích **Total Cost of Ownership (TCO)**. Một phép so sánh TCO công bằng phải tính cả chi phí gián tiếp (nhân công, cơ sở vật chất, capacity nhàn rỗi), không chỉ giá server hàng tháng.

### Licensing: BYOL vs license included

| Mô hình | Cách hoạt động | Khi nào phù hợp |
|---------|----------------|-----------------|
| **License included** | License phần mềm nằm trong giá theo giờ (ví dụ Windows Server trên EC2 hoặc một số engine RDS) | Chưa có license, muốn đơn giản và linh hoạt |
| **Bring Your Own License (BYOL)** | Dùng license bạn đã sở hữu, theo điều khoản của vendor | Đã đầu tư vào license; một số license cần **Dedicated Hosts** |

**AWS License Manager** giúp theo dõi việc dùng license và áp giới hạn trên nhiều account và cả on-premises.

### Rightsizing

**Rightsizing** là chọn instance type và kích thước khớp với workload thực tế, dựa trên số liệu sử dụng đo được. Ở on-premises, server được mua cho mức cao điểm năm năm. Trên cloud bạn có thể bắt đầu nhỏ và đổi kích thước sau. Đây thường là bước tối ưu chi phí đầu tiên và rẻ nhất.

### Tự động hóa và economies of scale

- **Tự động hóa** (infrastructure as code, auto scaling, lịch bật tắt) giảm nhân công, giảm lỗi do con người và giúp môi trường lặp lại được.
- **Economies of scale:** AWS mua với số lượng khổng lồ và chuyển phần tiết kiệm sang khách hàng qua giá thấp hơn. Bạn hưởng lợi mà không phải tự đàm phán.

Theo kinh nghiệm của mình khi làm business case migration cho ngân hàng, chênh lệch lớn nhất trong TCO thường đến từ license và từ số liệu utilization server trung thực, không phải từ bản thân phần cứng.

---

## Câu hỏi luyện tập

**1.** Một công ty muốn giảm năng lượng tiêu thụ của workload và theo dõi carbon footprint. Mục tiêu này thuộc pillar nào của Well-Architected?
- A. Cost Optimization
- B. Performance Efficiency
- C. Sustainability
- D. Operational Excellence

**2.** Một team dự định chuyển database MySQL tự quản từ EC2 instance sang Amazon RDS, không đổi code ứng dụng. Đây là chiến lược migration nào?
- A. Rehost
- B. Replatform
- C. Refactor
- D. Repurchase

**3.** Perspective nào của AWS CAF tập trung vào kỹ năng nhân viên, đào tạo và thay đổi tổ chức?
- A. Business
- B. Governance
- C. People
- D. Operations

**4.** Một ngân hàng cần migrate database Oracle on-premises sang Amazon Aurora PostgreSQL trong khi database nguồn vẫn phục vụ khách hàng. Kết hợp nào phù hợp nhất?
- A. AWS DataSync và VM Import/Export
- B. AWS DMS cùng schema conversion
- C. Chỉ AWS Transform MGN
- D. AWS Well-Architected Tool

**5.** Một công ty đã sở hữu license Microsoft SQL Server và muốn dùng chúng trên AWS. Đây là cách licensing nào?
- A. License included
- B. Bring Your Own License (BYOL)
- C. Savings Plans
- D. Consolidated billing

<details>
<summary>Đáp án</summary>

1. **C.** Năng lượng tiêu thụ và carbon footprint là Sustainability. Cost Optimization chỉ đúng nếu mục tiêu là về tiền.
2. **B.** Chuyển sang managed service với chút tối ưu nhưng không đổi kiến trúc là Replatform ("lift, tinker and shift").
3. **C.** People perspective bao gồm văn hóa, lãnh đạo, kỹ năng và thay đổi tổ chức.
4. **B.** AWS DMS chuyển dữ liệu trong khi nguồn vẫn hoạt động, và schema conversion xử lý việc đổi engine từ Oracle sang PostgreSQL. Transform MGN rehost nguyên server, không làm migration database khác engine.
5. **B.** Dùng license đã sở hữu là BYOL. Savings Plans và consolidated billing là tính năng giá và billing (Phần 10).

</details>

---

## Ghi nhớ

- Sáu pillar Well-Architected: **Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability**.
- **Well-Architected Tool** review workload theo các pillar, không tính thêm phí.
- **AWS CAF**: sáu perspective (Business, People, Governance, Platform, Security, Operations), bốn giai đoạn (Envision, Align, Launch, Scale).
- **7 Rs**: Retire, Retain, Rehost, Relocate, Repurchase, Replatform, Refactor.
- Migration database → **AWS DMS** (+ schema conversion khi khác engine). Rehost server → **AWS Transform MGN**.
- Kinh tế cloud: chi phí cố định → biến đổi, **TCO** đầy đủ gồm cả chi phí gián tiếp, **BYOL** vs license included, **rightsizing** trước tiên.

**Phần 4:** shared responsibility model, governance và compliance: AWS Artifact, CloudTrail, AWS Config, AWS Organizations và mã hóa.

## Tài liệu tham khảo

- [AWS Well-Architected Framework: What is AWS Well-Architected?](https://docs.aws.amazon.com/wellarchitected/latest/userguide/waf.html)
- [AWS Cloud Adoption Framework](https://aws.amazon.com/cloud-adoption-framework/)
- [AWS Prescriptive Guidance: About the migration strategies](https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html)
- [What is AWS Database Migration Service?](https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html)
