---
title: "AWS Cloud Practitioner (CLF-C02) — Phần 10: Billing, Pricing và Support"
description: "On-Demand vs Savings Plans vs Reserved Instances vs Spot, Free Tier mới, Cost Explorer vs Budgets vs Pricing Calculator, consolidated billing, các AWS Support plan hiện tại và nơi tìm trợ giúp, giải thích cho kỳ thi CLF-C02."
published: 2026-12-26
pubDate: 2026-12-26T18:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-10-billing-pricing-support-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - billing
  - cost-optimization
  - aws-support
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 10
  total: 10
---

Phần cuối của series nói về Domain 4, **Billing, Pricing, and Support** (12% đề). Đây là domain nhỏ nhất, nhưng câu hỏi rất dễ đoán. Nếu bạn phân biệt được các mô hình giá, biết công cụ chi phí nào làm gì và nhớ các Support plan, đây là những điểm dễ ăn.

---

## AWS tính giá thế nào

Ba ý nằm dưới gần như mọi câu hỏi về giá:

- **Pay as you go.** Hầu hết service không cần cam kết trước. Dùng bao nhiêu trả bấy nhiêu.
- **Cam kết thì được giảm.** Cam kết một mức sử dụng ổn định trong 1 hoặc 3 năm thì đơn giá giảm.
- **Dùng càng nhiều, đơn giá càng thấp.** Một số service, như storage của S3, có giá theo bậc.

Thông thường bạn trả cho ba thứ: **compute**, **storage** và **data transfer ra ngoài**. Dữ liệu đi *vào* AWS từ internet nhìn chung miễn phí. Dữ liệu đi *ra* internet thì tính tiền.

---

## Các lựa chọn mua EC2

Phần 7 đã giới thiệu sơ qua. Đây là bảng so sánh đầy đủ.

| Lựa chọn | Cách hoạt động | Mức giảm so với On-Demand | Phù hợp với |
|----------|----------------|---------------------------|-------------|
| **On-Demand** | Trả theo giây hoặc giờ, không cam kết | Không (mức gốc) | Workload ngắn hạn, khó đoán, test |
| **Savings Plans** | Cam kết một mức **chi $/giờ** cố định trong 1 hoặc 3 năm | Tới 72% | Mức dùng ổn định mà vẫn muốn linh hoạt |
| **Reserved Instances (RI)** | Cam kết một cấu hình instance cụ thể trong 1 hoặc 3 năm | Đáng kể, cùng ý tưởng với Savings Plans | Workload ổn định, dễ đoán (mô hình cũ hơn) |
| **Spot Instances** | Dùng capacity EC2 dư; AWS có thể lấy lại với cảnh báo trước **hai phút** | Tới 90% | Job chịu lỗi, linh hoạt: batch, CI, big data |
| **Dedicated Hosts** | Cả một server vật lý dành riêng cho bạn | Không phải lựa chọn giảm giá | **License phần mềm gắn với server (BYOL)**, compliance |
| **Dedicated Instances** | Instance chạy trên phần cứng dành riêng cho account của bạn, không kiểm soát ở mức host | Không phải lựa chọn giảm giá | Cần cô lập mà không muốn quản lý host |
| **On-Demand Capacity Reservations** | Giữ capacity trong một AZ cụ thể, tính theo giá On-Demand | Bản thân không giảm, kết hợp với Savings Plans | Đảm bảo capacity cho sự kiện quan trọng hoặc DR |

### Savings Plans chi tiết hơn

| Loại | Mức linh hoạt | Mức giảm |
|------|---------------|----------|
| **Compute Savings Plans** | Mọi instance family, size, Region, OS hay tenancy. Áp dụng cả cho AWS Fargate và AWS Lambda | Tới 66% |
| **EC2 Instance Savings Plans** | Cố định một instance family trong một Region | Tới 72% |

Hiện AWS thường khuyến nghị Savings Plans thay cho Reserved Instances với các cam kết mới. RI vẫn xuất hiện trong đề, nên cần biết từ vựng:

- **Kỳ hạn:** 1 năm hoặc 3 năm. Kỳ hạn dài hơn = giảm nhiều hơn.
- **Thanh toán:** All Upfront, Partial Upfront hoặc No Upfront. Trả trước càng nhiều = giảm càng nhiều.
- **Standard vs Convertible:** Convertible RI cho phép đổi thuộc tính instance, đổi lại mức giảm thấp hơn.

### Chọn lựa chọn nào trong câu hỏi

| Câu hỏi nói... | Đáp án |
|----------------|--------|
| "Chạy 24/7 trong 3 năm tới" | Savings Plans hoặc Reserved Instances |
| "Có thể bị gián đoạn", "giờ bắt đầu và kết thúc linh hoạt", "rẻ nhất" | Spot |
| "Ngắn hạn", "khó đoán", "không được gián đoạn" | On-Demand |
| "License phần mềm hiện có tính theo socket hoặc core" | Dedicated Hosts |
| "Phải đảm bảo capacity trong một AZ" | Capacity Reservations |

Trong các dự án ngân hàng, lớp integration lõi chạy cả ngày, mọi ngày, nên rất hợp với Savings Plans. Job đối soát batch ban đêm có thể retry là ứng viên tốt cho Spot. Không ai đặt payment API lên Spot.

---

## AWS Free Tier

Free Tier đã thay đổi vào tháng 7/2025, và nhiều tài liệu ôn thi cũ vẫn mô tả mô hình trước đó.

**Mô hình hiện tại cho account mới:**

- **Credit:** 100 USD khi đăng ký, cộng thêm tới 100 USD khi hoàn thành các hoạt động làm quen.
- **Free plan:** để thử nghiệm miễn phí. Kéo dài tối đa sáu tháng hoặc tới khi hết credit, tùy điều kiện nào tới trước. Bạn không bị tính tiền vượt quá credit, và chỉ dùng được một phần các service.
- **Paid plan:** truy cập đầy đủ AWS. Phần dùng vượt credit tính theo giá pay-as-you-go bình thường. Có thể nâng từ free lên paid bất cứ lúc nào, nhưng không thể chuyển ngược lại.
- **Always free:** hơn 30 service có mức dùng miễn phí hằng tháng không hết hạn.

> **Mẹo thi:** câu hỏi cũ mô tả ba loại ưu đãi miễn phí: "always free", "12 months free" và "short-term trials". Nếu gặp các thuật ngữ này, đó là mô hình áp dụng cho account tạo trước thay đổi tháng 7/2025. Dù mô hình nào, bài học vẫn vậy: mức miễn phí có giới hạn, và bạn nên đặt cảnh báo budget.

---

## Công cụ quản lý chi phí

Bảng này trả lời phần lớn câu hỏi Domain 4. Mấu chốt là **trước hay sau** khi tiêu tiền.

| Công cụ | Khi nào | Làm gì | Từ khóa trong câu hỏi |
|---------|---------|--------|----------------------|
| **AWS Pricing Calculator** | **Trước** khi deploy | Ước tính chi phí của một kiến trúc chưa xây | "Ước tính chi phí hằng tháng của workload dự kiến" |
| **AWS Billing and Cost Management console** | Hiện tại | Xem hóa đơn, phương thức thanh toán, invoice, credit | "Xem hóa đơn hiện tại" |
| **AWS Cost Explorer** | **Sau**, nhìn lại và dự báo | Trực quan hóa và phân tích chi phí, mức dùng trong quá khứ, kèm dự báo | "Phân tích xu hướng chi tiêu", "service nào tốn nhất" |
| **AWS Budgets** | Liên tục | Đặt ngưỡng chi phí hoặc mức dùng và nhận **cảnh báo** khi chi tiêu thực tế hoặc dự báo vượt ngưỡng | "Thông báo khi chi tiêu vượt $X" |
| **AWS Cost Anomaly Detection** | Liên tục | Dùng machine learning phát hiện chi tiêu bất thường và cảnh báo | "Phát hiện chi phí tăng đột biến" |
| **AWS Cost and Usage Report (CUR)** | Sau | Dữ liệu chi phí và mức dùng **chi tiết nhất**, gửi vào S3 | "Chi tiết nhất", "từng dòng", "phân tích bằng Athena" |

Ghi chú:

- CUR hiện được gửi qua **AWS Data Exports**, và **CUR 2.0** là định dạng được khuyến nghị. Câu hỏi trong đề chỉ gọi nó là Cost and Usage Report.
- **Cost Explorer vs Budgets:** Cost Explorer để *xem*. Budgets để *cảnh báo*.
- **Pricing Calculator vs Cost Explorer:** Pricing Calculator ước tính tương lai của thứ chưa tồn tại. Cost Explorer phân tích những gì bạn đã chi.

### Cost allocation tags

Tag là nhãn key-value gắn lên tài nguyên, ví dụ `CostCenter=Payments`. Sau khi **activate** chúng thành cost allocation tag trong Billing console, chúng xuất hiện trong Cost Explorer và CUR để bạn chia hóa đơn theo team, dự án hay môi trường. Có tag do AWS tạo và tag do người dùng định nghĩa.

Trong một ngân hàng có nhiều khối kinh doanh dùng chung hạ tầng AWS, tag là thứ giúp bộ phận tài chính tính đúng chi phí cho từng khối.

### Consolidated billing với AWS Organizations

Khi các account được gom vào **AWS Organizations** (Phần 4), management account có **consolidated billing**:

- **Một hóa đơn** cho mọi account trong organization.
- **Dễ theo dõi** chi phí của từng account.
- **Gộp mức sử dụng**, nên các bậc giá theo khối lượng, giảm giá Reserved Instance và Savings Plans được chia sẻ giữa các account.
- **Không tốn thêm phí.**

> **Mẹo thi:** "một công ty có nhiều AWS account muốn một hóa đơn và được giảm giá theo khối lượng" → AWS Organizations với consolidated billing.

---

## AWS Support plans

AWS tổ chức lại các Support plan vào cuối năm 2025. Đây là danh sách hiện tại, theo trang so sánh chính thức:

| | **Basic** | **Business Support+** | **Enterprise Support** | **Unified Operations** |
|---|---|---|---|---|
| Giá | Có sẵn cho mọi người | Mức cao hơn giữa 29 USD/tháng mỗi account và một % chi tiêu AWS theo bậc | Mức cao hơn giữa 5.000 USD/tháng và một % theo bậc | Mức cao hơn giữa 50.000 USD/tháng và một % theo bậc |
| Case hỗ trợ kỹ thuật | Không (chỉ account và billing) | Phone, web và chat 24/7, không giới hạn case | Như Business Support+ | Như Business Support+ |
| Phản hồi nhanh nhất (hệ thống quan trọng bị sập) | Không áp dụng | Dưới 30 phút | Dưới 15 phút | Dưới 5 phút |
| Trusted Advisor | Core checks | Đầy đủ các check | Đầy đủ kèm Trusted Advisor Priority | Đầy đủ kèm Trusted Advisor Priority |
| Technical Account Manager (TAM) | Không | Không | **TAM riêng (designated)** | **TAM riêng** và một đội chuyên gia |

Cần nhớ:

- **Basic** có customer service 24/7 cho câu hỏi về account và billing, tài liệu, AWS re:Post, AWS Health Dashboard và core Trusted Advisor checks. **Không có case hỗ trợ kỹ thuật.**
- **Business Support+** được AWS gọi là plan tối thiểu khuyến nghị cho workload production.
- **TAM riêng** = Enterprise Support trở lên. Enterprise Support còn bao gồm AWS Security Incident Response.
- **Unified Operations** dành cho workload quan trọng nhất, với thời gian phản hồi nhanh nhất.

> **Tên plan cũ:** Developer, Business và Enterprise On-Ramp sẽ ngừng vào ngày 1/1/2027. Khách hàng Developer và Business có thể chuyển sang Business Support+, còn khách hàng Enterprise On-Ramp đang được chuyển sang Enterprise Support. Nhiều câu hỏi luyện tập được viết trước thay đổi này. Nếu gặp tên cũ, logic vẫn giữ nguyên: plan trả phí rẻ nhất dành cho test và phát triển, Business là plan đầu vào cho production với phone và chat 24/7, Enterprise On-Ramp có một nhóm TAM dùng chung, và Enterprise có TAM riêng.

Giá và chi tiết plan có thể thay đổi. Hãy kiểm tra [trang so sánh AWS Support plan](https://aws.amazon.com/premiumsupport/plans/) trước khi đi thi.

---

## AWS Trusted Advisor

Trusted Advisor kiểm tra account của bạn và đưa ra khuyến nghị theo sáu nhóm:

| Nhóm | Ví dụ check |
|------|-------------|
| **Cost optimization** | Tài nguyên nhàn rỗi hoặc dùng ít |
| **Performance** | Instance bị dùng quá tải |
| **Security** | Port mở trong security group, MFA cho root user |
| **Fault tolerance** | Tài nguyên chỉ nằm trong một AZ, thiếu backup |
| **Service limits** | Mức dùng gần chạm service quota |
| **Operational excellence** | Best practice về vận hành |

Basic Support có toàn bộ check về service limits cùng một số check chọn lọc về security và fault tolerance. Các plan trả phí có đầy đủ.

---

## Những nơi khác để tìm trợ giúp

| Nguồn | Là gì |
|-------|-------|
| **AWS Health Dashboard** | Tình trạng service nói chung, cùng các sự kiện ảnh hưởng tới account và tài nguyên **của bạn**, như bảo trì theo lịch |
| **AWS re:Post** | Trang hỏi đáp cộng đồng do AWS vận hành, có câu trả lời từ cộng đồng và chuyên gia AWS |
| **AWS Knowledge Center** | Bài viết do AWS soạn, trả lời các câu hỏi phổ biến nhất của khách hàng |
| **AWS Marketplace** | Catalog số để tìm, mua và deploy phần mềm, dữ liệu và dịch vụ của bên thứ ba, tính tiền qua hóa đơn AWS |
| **AWS Partner Network (APN)** | Cộng đồng toàn cầu gồm các đối tác tư vấn và công nghệ giúp khách hàng xây dựng trên AWS |
| **AWS Professional Services** | Đội chuyên gia của chính AWS, làm cùng khách hàng trong các dự án lớn, thường phối hợp với partner |
| **Tài liệu và whitepaper của AWS** | Nguồn chính thức cho chi tiết service và best practice |

> AWS IQ, một marketplace để thuê freelancer có chứng chỉ AWS, đã ngừng hoạt động năm 2026. Nếu câu hỏi luyện tập cũ có đáp án này, ý nó muốn kiểm tra là "tìm chuyên gia có chứng chỉ AWS cho một dự án ngắn". Ngày nay hướng đó là AWS Partner Network.

---

## Câu hỏi luyện tập

**1.** Một công ty chạy workload ổn định trên EC2 suốt ngày đêm và dự kiến giữ trong ba năm. Theo thời gian, họ có thể đổi instance family và Region. Lựa chọn nào cho mức giảm lớn nhất mà vẫn giữ được sự linh hoạt đó?
- A. On-Demand Instances
- B. Compute Savings Plans
- C. Spot Instances
- D. Dedicated Hosts

**2.** Một team muốn nhận email khi chi tiêu AWS dự báo trong tháng vượt 1.000 USD. Nên dùng service nào?
- A. AWS Cost Explorer
- B. AWS Pricing Calculator
- C. AWS Budgets
- D. AWS Cost and Usage Report

**3.** Một solutions architect cần ước tính chi phí hằng tháng của một kiến trúc mới trước khi deploy bất cứ thứ gì. Nên dùng công cụ nào?
- A. AWS Pricing Calculator
- B. AWS Cost Explorer
- C. AWS Trusted Advisor
- D. AWS Billing and Cost Management console

**4.** Một công ty muốn có TAM riêng với Support plan rẻ nhất có cung cấp TAM. Nên chọn plan nào?
- A. Basic
- B. Business Support+
- C. Enterprise Support
- D. Unified Operations

**5.** Một công ty dịch vụ tài chính có 40 AWS account và muốn một hóa đơn duy nhất cùng giảm giá theo khối lượng được chia sẻ. Nên dùng gì?
- A. Cost allocation tags
- B. AWS Organizations với consolidated billing
- C. AWS Marketplace
- D. Budgets riêng trong từng account

**6.** Một job xử lý dữ liệu có thể dừng và chạy lại bất cứ lúc nào, và cần chạy với chi phí thấp nhất có thể. Lựa chọn EC2 nào phù hợp nhất?
- A. Reserved Instances
- B. On-Demand Instances
- C. Spot Instances
- D. Dedicated Instances

<details>
<summary>Đáp án</summary>

1. **B.** Compute Savings Plans giảm giá lớn cho cam kết chi tiêu 1 hoặc 3 năm và áp dụng cho mọi instance family và Region. EC2 Instance Savings Plans sẽ khóa family và Region.
2. **C.** Budgets gửi cảnh báo theo chi tiêu thực tế hoặc dự báo. Cost Explorer để phân tích, không gửi cảnh báo.
3. **A.** Pricing Calculator ước tính chi phí trước khi deploy. Cost Explorer chỉ hiển thị những gì bạn đã chi.
4. **C.** Enterprise Support là plan thấp nhất có TAM riêng. Business Support+ không có TAM, còn Unified Operations đắt hơn.
5. **B.** Consolidated billing trong AWS Organizations cho một hóa đơn và gộp mức dùng để hưởng giá theo khối lượng.
6. **C.** Spot là lựa chọn rẻ nhất và hợp với công việc có thể bị gián đoạn.

</details>

---

## Ghi nhớ

- **On-Demand** = linh hoạt, không cam kết. **Savings Plans / RI** = cam kết 1 hoặc 3 năm. **Spot** = rẻ nhất, có thể bị gián đoạn. **Dedicated Hosts** = license gắn với server.
- **Free Tier** hiện cho account mới credit cùng free plan tối đa sáu tháng, bên cạnh các ưu đãi always free.
- **Pricing Calculator** = trước. **Cost Explorer** = phân tích. **Budgets** = cảnh báo. **CUR** = chi tiết nhất.
- **Cost allocation tags** chia chi phí, **consolidated billing** gộp chi phí.
- Support: **Basic** không có case kỹ thuật, **Business Support+** là plan đầu vào cho production, **TAM riêng** bắt đầu từ **Enterprise Support**.
- **Trusted Advisor** = khuyến nghị theo sáu nhóm. **Health Dashboard** = sự kiện ảnh hưởng tới account của bạn.

Series khép lại tại đây. Qua mười phần, chúng ta đã đi hết bốn domain của đề thi: cloud concepts, security và compliance, technology và services, billing và support. Lời khuyên của mình cho tuần cuối: làm lại câu hỏi luyện tập của mọi phần, làm bộ câu hỏi luyện tập chính thức miễn phí trên AWS Skill Builder, và ôn lại domain bạn thấy yếu nhất. Chúc bạn thi tốt.

## Tài liệu tham khảo

- [AWS Support plan comparison](https://aws.amazon.com/premiumsupport/plans/)
- [AWS Support plans and end of support for Developer, Business and Enterprise On-Ramp](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html)
- [Choosing a purchasing option for Amazon EC2 (AWS Decision Guides)](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/ec2-purchasing-options-aws-how-to-choose.html)
- [AWS Free Tier FAQs](https://aws.amazon.com/free/free-tier-faqs/)
