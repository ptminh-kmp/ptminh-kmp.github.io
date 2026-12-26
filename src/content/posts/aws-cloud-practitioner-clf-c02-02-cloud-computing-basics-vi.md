---
title: "AWS Cloud Practitioner (CLF-C02) — Phần 2: Cloud computing là gì? Lợi ích, mô hình dịch vụ và mô hình triển khai"
description: "Từ tự mua server đến thuê theo giây: sáu lợi ích của cloud, IaaS vs PaaS vs SaaS, và cloud vs hybrid vs on-premises, giải thích cho kỳ thi CLF-C02."
published: 2026-12-26
pubDate: 2026-12-26T10:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-02-cloud-computing-basics-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - cloud-concepts
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 2
  total: 10
---

Phần 1 nói về kỳ thi. Hôm nay bắt đầu Domain 1, **Cloud Concepts** (24% đề), với câu hỏi nền tảng cho mọi thứ phía sau: cloud computing là gì, và vì sao doanh nghiệp chuyển lên cloud?

---

## Trước khi có cloud

Hãy hình dung một ngân hàng ra mắt app mobile mới theo cách truyền thống:

1. Ước lượng lưu lượng cao điểm cho 3–5 năm tới.
2. Mua server, storage và thiết bị mạng đủ cho mức cao điểm đó.
3. Chờ vài tuần để giao hàng, rồi lắp đặt, đi dây, cấp điện và làm mát trong data center.
4. Thuê người vá lỗi, giám sát và thay phần cứng.

Vấn đề thấy rõ:

- **Chi phí đầu tư ban đầu lớn (CapEx)** trước khi có khách hàng đầu tiên.
- **Phải đoán capacity.** Đoán thấp thì app sập ngày ra mắt. Đoán cao thì server đắt tiền nằm không.
- **Chậm.** Mỗi môi trường mới lại là một vòng mua sắm.
- **Việc nặng nhọc không tạo khác biệt.** Lắp server không làm app của bạn tốt hơn.

---

## Vậy cloud computing là gì?

AWS định nghĩa cloud computing là **cung cấp tài nguyên IT theo nhu cầu qua internet, trả tiền theo mức sử dụng (pay-as-you-go)**.

Thay vì sở hữu phần cứng, bạn thuê compute, storage, database và nhiều thứ khác từ nhà cung cấp, khởi tạo trong vài phút và chỉ trả cho phần đã dùng.

Định nghĩa phổ biến của NIST bổ sung năm đặc điểm, rất tiện để nhận ra câu hỏi "đây có phải cloud không?":

| Đặc điểm | Ý nghĩa |
|----------|---------|
| On-demand self-service | Bạn tự tạo tài nguyên, không cần gửi ticket cho ai |
| Broad network access | Truy cập qua mạng từ nhiều loại thiết bị |
| Resource pooling | Nhà cung cấp phục vụ nhiều khách hàng trên phần cứng dùng chung |
| Rapid elasticity | Mở rộng và thu hẹp nhanh, thường là tự động |
| Measured service | Mức sử dụng được đo đếm, dùng bao nhiêu trả bấy nhiêu |

---

## Sáu lợi ích của cloud computing

Sáu điều này lấy từ chính tài liệu của AWS và xuất hiện trong đề gần như nguyên văn. Hãy học thuộc.

| # | Lợi ích | Nói đơn giản |
|---|---------|--------------|
| 1 | **Trade fixed expense for variable expense** | Trả theo mức dùng thay vì bỏ tiền xây data center trước (CapEx → OpEx) |
| 2 | **Benefit from massive economies of scale** | AWS mua với số lượng khổng lồ nên giá mỗi đơn vị thấp hơn bạn tự mua |
| 3 | **Stop guessing capacity** | Tăng giảm theo nhu cầu thật |
| 4 | **Increase speed and agility** | Có tài nguyên mới trong vài phút, thử nghiệm rẻ và nhanh |
| 5 | **Stop spending money running and maintaining data centers** | Tập trung vào khách hàng, không phải lắp đặt và làm mát |
| 6 | **Go global in minutes** | Triển khai ở nhiều Region trên thế giới chỉ với vài cú click |

> **Mẹo thi:** câu hỏi nói "công ty muốn tránh khoản đầu tư ban đầu lớn" là lợi ích 1. "Tránh over-provisioning" là lợi ích 3.

---

## Từ vựng đề thi rất hay dùng

- **Scalability:** khả năng chịu tải lớn hơn bằng cách thêm tài nguyên.
  - *Vertical* (scale up): instance to hơn.
  - *Horizontal* (scale out): nhiều instance hơn.
- **Elasticity:** *tự động* tăng **và giảm** theo nhu cầu, không trả tiền cho capacity nhàn rỗi.
- **High availability:** hệ thống vẫn chạy khi một thành phần hỏng, thường nhờ trải ra nhiều Availability Zone.
- **Fault tolerance:** hệ thống tiếp tục hoạt động không gián đoạn kể cả khi thành phần hỏng.
- **Agility:** tốc độ bạn thử, sai và ra sản phẩm.

Scalability và elasticity dễ nhầm. Elasticity là phiên bản *tự động, theo cả hai chiều*.

---

## Mô hình dịch vụ: IaaS, PaaS, SaaS

Các mô hình khác nhau ở chỗ **nhà cung cấp quản lý giúp bạn bao nhiêu**.

```
              On-premises   IaaS        PaaS        SaaS
Application   Bạn           Bạn         Bạn         Nhà cung cấp
Data          Bạn           Bạn         Bạn         Nhà cung cấp*
Runtime       Bạn           Bạn         NCC         NCC
OS            Bạn           Bạn         NCC         NCC
Virtualization Bạn          NCC         NCC         NCC
Servers       Bạn           NCC         NCC         NCC
Storage       Bạn           NCC         NCC         NCC
Networking    Bạn           NCC         NCC         NCC

NCC = nhà cung cấp
* Bạn vẫn chịu trách nhiệm ai được truy cập dữ liệu của mình.
```

| Mô hình | Bạn quản lý | Ví dụ | Ví dụ đời thường |
|---------|-------------|-------|------------------|
| **IaaS** (Infrastructure as a Service) | OS, runtime, app, data | Amazon EC2 | Thuê căn hộ trống |
| **PaaS** (Platform as a Service) | App và data | AWS Elastic Beanstalk | Thuê căn hộ có sẵn nội thất |
| **SaaS** (Software as a Service) | Chỉ cách dùng và ai được truy cập | Ứng dụng có sẵn như Salesforce, Microsoft 365 | Ở khách sạn |

Càng sang phải, bạn càng ít quyền kiểm soát, và cũng càng ít việc vận hành.

---

## Mô hình triển khai

| Mô hình | Chạy ở đâu | Khi nào doanh nghiệp chọn |
|---------|-----------|---------------------------|
| **Cloud** (cloud-native) | Toàn bộ trên public cloud như AWS | App mới, startup, migration toàn phần |
| **Hybrid** | Một phần on-premises, một phần trên cloud, kết nối với nhau | Ngân hàng và doanh nghiệp có hệ thống core cũ hoặc quy định lưu trữ dữ liệu |
| **On-premises** (private cloud) | Data center riêng, dùng ảo hóa và tự động hóa | Yêu cầu kiểm soát chặt; đôi khi dùng AWS Outposts |

Trong các dự án ngân hàng mình làm, **hybrid** là chuyện bình thường: core banking ở lại on-premises nhiều năm, còn các kênh số mới và lớp tích hợp chuyển lên AWS, nói chuyện với core qua kết nối riêng như AWS Direct Connect hoặc VPN.

---

## Câu hỏi luyện tập

**1.** Đâu là một trong sáu lợi ích của cloud computing?
- A. Trade variable expense for fixed expense
- B. Stop guessing capacity
- C. Chạy mọi workload trên phần cứng dedicated
- D. Tăng vốn đầu tư ban đầu

**2.** Một công ty muốn số server tự động tăng vào ban ngày và giảm vào ban đêm. Đây là khái niệm nào?
- A. Fault tolerance
- B. Vertical scaling
- C. Elasticity
- D. Economies of scale

**3.** Một team muốn deploy web app bằng cách upload code, không phải quản lý server hay OS bên dưới. Mô hình dịch vụ nào phù hợp nhất?
- A. IaaS
- B. PaaS
- C. SaaS
- D. On-premises

**4.** Một ngân hàng giữ hệ thống core trong data center riêng và chạy dịch vụ mobile mới trên AWS, kết nối qua đường riêng. Đây là mô hình triển khai nào?
- A. Cloud
- B. Hybrid
- C. On-premises
- D. Multi-tenant SaaS

<details>
<summary>Đáp án</summary>

1. **B.** A bị đảo ngược. Lợi ích thật là đổi chi phí *cố định* lấy chi phí *biến đổi*.
2. **C.** Elasticity là tự động tăng giảm theo cả hai chiều.
3. **B.** PaaS, ví dụ Elastic Beanstalk, giúp bạn chỉ tập trung vào code.
4. **B.** Một phần on-premises, một phần cloud, kết nối với nhau.

</details>

---

## Ghi nhớ

- Cloud = tài nguyên IT theo nhu cầu qua internet, **pay-as-you-go**.
- Thuộc lòng **sáu lợi ích**.
- **Elasticity** là tự động scale theo cả hai chiều.
- IaaS → PaaS → SaaS: mỗi bước bạn quản lý ít hơn.
- Cloud, hybrid, on-premises: hybrid rất phổ biến trong các ngành bị quản lý chặt.

**Phần 3:** AWS Well-Architected Framework, chiến lược migration (Cloud Adoption Framework và 7 Rs) và kinh tế cloud.

## Tài liệu tham khảo

- [Overview of Amazon Web Services: Six advantages of cloud computing](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html)
- [What is cloud computing? (AWS)](https://aws.amazon.com/what-is-cloud-computing/)
- [CLF-C02 Exam Guide (PDF)](https://docs.aws.amazon.com/pdfs/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.pdf)
