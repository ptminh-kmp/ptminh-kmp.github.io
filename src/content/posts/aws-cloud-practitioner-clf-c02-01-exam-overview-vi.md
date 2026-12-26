---
title: "AWS Cloud Practitioner (CLF-C02) — Phần 1: Tổng quan kỳ thi và lộ trình ôn 4 tuần"
description: "Kỳ thi CLF-C02 kiểm tra những gì, chấm điểm ra sao, và lộ trình 4 tuần để đi từ con số 0 đến sẵn sàng thi. Bài mở đầu series 10 phần."
published: 2026-12-26
pubDate: 2026-12-26T09:00:00.000Z
slug: aws-cloud-practitioner-clf-c02-01-exam-overview-vi
tags:
  - aws
  - aws-certification
  - cloud-practitioner
  - clf-c02
  - study-plan
category: aws
lang: vi
series:
  name: "AWS Cloud Practitioner (CLF-C02) Study Guide"
  order: 1
  total: 10
---

Mình làm các dự án tích hợp hệ thống cho ngân hàng, và gần như buổi họp kiến trúc nào bây giờ cũng bắt đầu bằng câu "phần nào sẽ lên AWS?". Chứng chỉ **AWS Certified Cloud Practitioner** là con đường ngắn nhất để nói chuyện tự tin bằng ngôn ngữ đó, dù bạn là developer, BA, PM hay làm sales.

Series này là tài liệu ôn thi của chính mình cho phiên bản thi hiện tại, **CLF-C02**. Mỗi phần bám theo exam guide chính thức, giải thích bằng lời dễ hiểu và kết thúc bằng vài câu hỏi luyện tập do mình tự soạn.

---

## Kỳ thi trong một bảng

| Mục | Chi tiết |
|-----|----------|
| Mã thi | CLF-C02 |
| Số câu | 65 câu: 50 câu tính điểm + 15 câu không tính điểm (bạn không biết câu nào) |
| Dạng câu hỏi | Multiple choice (1 đáp án đúng) và multiple response (2 đáp án đúng trở lên) |
| Thời gian | 90 phút |
| Điểm đậu | 700 trên thang 100–1.000 |
| Lệ phí | 100 USD (xem trang chính thức để biết thuế và quy đổi tiền) |
| Hình thức | Thi tại trung tâm Pearson VUE hoặc thi online có giám sát |

Không bị trừ điểm khi chọn sai, nên **đừng bao giờ bỏ trống câu nào**.

Cách chấm là *compensatory*: bạn không cần đậu từng domain, chỉ cần đủ điểm tổng. Phần yếu có thể bù bằng phần mạnh, nhưng Security và các service cốt lõi chiếm quá nhiều để bỏ qua.

---

## Bốn domain của đề thi

| # | Domain | Tỷ trọng | Thực chất là gì |
|---|--------|----------|-----------------|
| 1 | Cloud Concepts | 24% | Vì sao dùng cloud, nguyên tắc thiết kế, migration, kinh tế cloud |
| 2 | Security and Compliance | 30% | Shared responsibility, IAM, governance, các security service |
| 3 | Cloud Technology and Services | 34% | Hạ tầng toàn cầu, compute, storage, database, network, AI/ML, analytics |
| 4 | Billing, Pricing, and Support | 12% | Mô hình giá, công cụ quản lý chi phí, các gói Support |

Hai điều rút ra:

- **Domain 2 và 3 chiếm 64% đề.** Nếu chỉ có một cuối tuần, hãy dồn vào đây.
- Domain 4 nhỏ nhưng toàn "điểm dễ" khi bạn thuộc bảng các gói Support và công cụ chi phí.

---

## Kỳ thi này là gì (và không phải là gì)

Cloud Practitioner là kỳ thi về **độ rộng**. Đề hỏi *service nào phù hợp với nhu cầu này*, không hỏi *cấu hình nó ra sao*.

Một câu hỏi điển hình:

> Một công ty muốn chạy code khi có sự kiện xảy ra mà không phải quản lý server. Nên dùng service nào?

Bạn cần nhận ra đáp án là **Lambda**. Bạn **không** cần biết cách chỉnh memory của Lambda hay viết handler.

Vậy kỹ năng cần luyện là: *đọc một nhu cầu nghiệp vụ, ghép nó với đúng service hoặc khái niệm của AWS*.

---

## Lộ trình của series

| Phần | Chủ đề | Domain |
|------|--------|--------|
| 1 | Tổng quan kỳ thi và lộ trình ôn (bài này) | — |
| 2 | Cloud computing là gì: lợi ích, mô hình dịch vụ và triển khai | 1 |
| 3 | Well-Architected Framework, migration (CAF, 7 Rs) và kinh tế cloud | 1 |
| 4 | Shared responsibility model, governance và compliance | 2 |
| 5 | IAM và các security service | 2 |
| 6 | Hạ tầng toàn cầu và các cách triển khai trên AWS | 3 |
| 7 | Compute và networking | 3 |
| 8 | Storage và database | 3 |
| 9 | AI/ML, analytics và các nhóm service khác | 3 |
| 10 | Billing, pricing và các gói Support | 4 |

---

## Lộ trình ôn 4 tuần

Khoảng 1 giờ mỗi ngày trong tuần, 2–3 giờ vào cuối tuần.

**Tuần 1: Nền tảng (Phần 2–3)**
- Tạo tài khoản AWS và bật **billing alarm / AWS Budgets** ngay ngày đầu tiên.
- Nắm từ vựng cloud: elasticity, scalability, high availability, CapEx và OpEx.

**Tuần 2: Bảo mật (Phần 4–5)**
- Tự vẽ lại shared responsibility model mà không nhìn tài liệu.
- Thực hành trên console: tạo IAM user, group, gắn policy, bật MFA cho root user.

**Tuần 3: Các service cốt lõi (Phần 6–9)**
- Làm một trang cheat sheet: *nhu cầu → service*.
- Thực hành: chạy một EC2 instance free tier, upload file lên S3, rồi xóa cả hai.

**Tuần 4: Billing và luyện đề (Phần 10)**
- Học thuộc bảng các gói Support.
- Làm bộ câu hỏi luyện tập miễn phí chính thức trên **AWS Skill Builder**, xem lại mọi câu sai, rồi đặt lịch thi.

---

## Mẹo làm bài thực sự có ích

1. **Đọc câu cuối trước.** Nó cho biết đề đang hỏi gì ("tiết kiệm chi phí nhất", "ít công vận hành nhất").
2. **Để ý từ khóa.** "Serverless" thường là Lambda/Fargate/DynamoDB. "Managed relational database" là RDS/Aurora. "Nội dung toàn cầu, độ trễ thấp" là CloudFront.
3. **Loại trừ trước.** Thường có hai đáp án sai rõ ràng. Chọn giữa hai cái còn lại.
4. **Đánh dấu rồi đi tiếp.** 90 phút cho 65 câu là khoảng 80 giây mỗi câu. Đừng sa lầy.

---

## Câu hỏi luyện tập

**1.** Đề thi CLF-C02 có bao nhiêu câu tính điểm?
- A. 65
- B. 50
- C. 15
- D. 90

**2.** Domain nào có tỷ trọng cao nhất?
- A. Cloud Concepts
- B. Security and Compliance
- C. Cloud Technology and Services
- D. Billing, Pricing, and Support

<details>
<summary>Đáp án</summary>

1. **B.** Tổng cộng 65 câu, nhưng 15 câu không tính điểm.
2. **C.** Cloud Technology and Services chiếm 34%.

</details>

---

## Tài liệu chính thức

- [Trang AWS Certified Cloud Practitioner](https://aws.amazon.com/certification/certified-cloud-practitioner/)
- [CLF-C02 Exam Guide (PDF)](https://docs.aws.amazon.com/pdfs/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.pdf)

**Phần 2:** cloud computing thực sự là gì, sáu lợi ích mà AWS luôn nhắc lại, và so sánh IaaS, PaaS, SaaS.
