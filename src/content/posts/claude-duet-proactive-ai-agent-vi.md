---
lang: vi
title: "Claude Duet: Agent Chủ Động Làm Việc Khi Bạn Vắng Mặt"
description: "Claude Duet của Anthropic là một agent chủ động, đứng riêng — nó đọc email và lịch, gửi brief mỗi sáng, và tiếp tục làm việc khi bạn đi vắng. Đây là những gì bạn cần biết."
published: 2026-12-26
category: AI
tags: ["Claude", "Anthropic", "AI Agents", "Claude Duet", "Năng suất", "Trợ lý AI"]
author: minhpt
mermaid: true

---

*Phần lớn trợ lý AI chờ bạn mở chat và hỏi. Claude Duet là đặt cược của Anthropic vào bước tiếp theo theo hướng ngược lại: một agent tự đến với bạn trước — với brief, với cảnh báo, và với bản nháp đã xong.*

## Claude Duet là gì?

**Claude Duet** là một **agent AI chủ động cho công việc**, có dưới dạng app riêng trên **iOS, Android, Mac và web** (`claude.ai/duet`).

Nó kiểm tra các tool đã kết nối như email và lịch suốt cả ngày và **nhặt việc lên mà không cần được nhờ**. Nó có thể đề xuất giờ cho cuộc gọi khách hàng tiếp theo, dựng bộ slide bạn đang trì hoãn, hay prototype một bản cập nhật website từ transcript cuộc họp — và chuẩn bị sẵn bản nháp trong các app bạn dùng, còn bạn vẫn kiểm soát cái gì được gửi đi.

Nó chạy trên **Claude Opus 5.5** theo mặc định — model "daily driver" mạnh nhất của Anthropic cho công việc tri thức và computer use — và dùng chung **memory, skills, plugins và các app đã kết nối** từ tài khoản Claude của bạn, nên nó hiểu ngữ cảnh ngay từ tin nhắn đầu tiên.

## Một ngày với Claude Duet

```mermaid
flowchart LR
  M[8:30 Brief buổi sáng] --> A[11:05 Làm việc khi bạn vắng mặt]
  A --> P[13:50 Báo cái gì cần bạn]
  P --> D[16:10 Biến ý tưởng thành bản nháp]
```

- **8:30 — Bắt đầu ngày của bạn sớm hơn một bước.** Brief buổi sáng với ưu tiên, quyết định nhanh và phần chuẩn bị cho từng cuộc họp: tài liệu pre-read, cập nhật mới nhất từ Slack, và ai sẽ có mặt. Nó chỉ ra việc gấp và biết việc gì chờ được.
- **11:05 — Giữ việc tiếp tục chạy khi bạn vắng mặt.** Khi bạn đang họp hay rời bàn, Claude xử lý phần việc tồn: tìm transcript, nghiên cứu sâu, cập nhật tài liệu.
- **13:50 — Biết cái gì cần bạn, và khi nào.** Nó báo những gì gấp hoặc liên quan trong các chat và channel bạn tham gia — kể cả khi bạn không bị tag — và nhắc bạn về lời hứa chưa thực hiện, soạn sẵn bản nháp để bạn duyệt.
- **16:10 — Biến ý tưởng thành bản nháp đầu tiên.** Nói qua mục tiêu, nó chia thành các task; nó có thể tạo whiteboard, mô hình tài chính trên bảng tính, hay prototype site mới.

## Khác gì so với Claude

| | Claude Duet | Claude |
|---|---|---|
| **Tốt nhất cho** | Giữ cho ngày làm việc và công việc tiếp diễn | Suy nghĩ sâu về một việc, ngay lúc này |
| **Cách bắt đầu** | Claude chủ động đến với bạn bằng brief, follow-up, cập nhật | Bạn mang việc đến Claude và cùng làm |
| **Cách tổ chức** | Channel cho các hội thoại đang chạy, Claude tự sắp xếp | Chat và project cho công việc tập trung, sâu |
| **Điểm giống** | Cùng memory, skills, plugins, artifacts | Cùng memory, skills, plugins, artifacts |

## Nó làm được gì

```mermaid
flowchart LR
  T[Email lịch chat file] --> D[Claude Duet]
  B[Máy và trình duyệt trên cloud] --> D
  C[Memory skills plugins] --> D
  D --> O[Bản nháp tài liệu slide prototype]
  D --> G[Duyệt trước hành động nhạy cảm]
```

- **Máy tính riêng trên cloud.** Claude Duet làm việc trên trình duyệt/máy cloud trong lúc bạn vắng mặt. Có sự cho phép, nó chuyển sang Chrome của bạn và điều hướng các site bạn đã đăng nhập.
- **Connector và plugin.** Hơn 15.000 connector và plugin trong Claude Marketplace; với site không có connector, nó dùng trình duyệt từ xa của riêng nó. Bạn có thể bật computer use trên Mac, hoặc cho nó quyền đọc file bạn chọn (chỉ đọc).
- **Channels.** Mỗi luồng việc nằm một nơi, để hội thoại không bị chôn trong một thread.
- **Memory bền.** Góp ý như với đồng nghiệp — Claude nhớ và áp dụng vào artifact tiếp theo.
- **Tab Tasks.** Việc đang làm, đã lưu, và đã qua nằm một chỗ — danh sách to-do chung giữa bạn và Claude, nơi bạn lái công việc.

## Kiểm soát và an toàn

Giao việc nhạy cảm không có nghĩa là mất quyền kiểm soát:

- **Duyệt trước hành động quan trọng.** Claude Duet được thiết kế để hỏi bạn trước khi gửi tin nhắn nhạy cảm hay thanh toán. (Có lúc nó không hỏi — ví dụ khi chạy task bạn đã lên lịch.)
- **Đặt luật riêng một lần.** Nói Claude điều gì được làm không cần hỏi; nó vẫn được thiết kế để hỏi trước việc rủi ro hơn.
- **Xem nó đang làm gì.** Xem trình duyệt của nó, xen vào và tiếp quản bất kỳ lúc nào, rồi giao lại.
- **Classifier an toàn riêng** kiểm tra hành động quan trọng có đúng với điều bạn yêu cầu không — cùng lớp bảo vệ sau Claude và Claude Code.
- **Memory thuộc về bạn** — xoá lịch sử, reset những gì nó nhớ, và nó hỏi trước khi học văn phong của bạn.

## Thay đổi từ research preview

Sau giai đoạn research preview, Anthropic nói đã cải thiện bốn điểm:

1. **Làm xong nhiều việc hơn** — thay vì đưa danh sách bước, nó tự làm nhiều hơn rồi trả về cho bạn duyệt.
2. **Làm phiền ít hơn** — hỏi ít hơn khoảng một phần ba trước việc email, lịch, tài liệu; khi cần quyết định thì kèm gợi ý.
3. **Phối hợp sâu hơn giữa các sản phẩm Claude** — có thể khởi tạo project hoặc phiên Claude Code từ app; Duet nhắn được cho các phiên Claude Code và project mà không cần thẻ xin phép mỗi lần (Auto mode kiểm tra từng cái).
4. **Thấy rõ hơn** — xem trình duyệt, tiếp quản, tab Tasks, và đăng nhập qua 1Password ở các nước đủ điều kiện (password manager tích hợp đang lên kế hoạch).

## Khả dụng

- Có trong các gói **Pro, Max, Ultra và Team**, dùng chung hạn mức của gói (việc phức tạp có thể tốn nhiều hơn một hội thoại thường).
- **iOS, Android, Mac và web** tại `claude.ai/duet`.
- Có ở hơn 150 quốc gia — **trừ** EEA, Anh và Thuỵ Sĩ (đang bổ sung).
- Doanh nghiệp có thể xin **private beta** qua đội sales của Anthropic.

## Quan điểm của tôi

Thay đổi đáng chú ý ở đây không phải model — mà là **hướng của cuộc hội thoại**. Claude chờ bạn prompt; Duet có một uỷ nhiệm thường trực: quan sát, chuẩn bị, soạn nháp, rồi báo lại. Nó gần với một chief of staff hơn là chatbot, và đó là cùng mô thức "ambient agent" mà cả ngành đang tiến tới.

Hai chi tiết nổi bật:

1. **Mô hình phê duyệt chính là sản phẩm.** Khác biệt giữa agent hữu ích và agent thành rủi ro là nó làm gì *mà không hỏi*. Câu trả lời của Anthropic — hệ thống luật riêng cộng classifier trước hành động rủi ro — là phần đáng nghiên cứu.
2. **Nó không nhằm thay thế Claude.** Duet để đẩy ngày làm việc đi tới; Claude để suy nghĩ sâu cùng bạn. Cách tách (channel vs chat, chủ động vs phản ứng) rõ ràng hơn việc nhét mọi thứ vào một bề mặt.

Đánh đổi: đây là cuộc chơi trong hệ sinh thái Anthropic (connector, memory, hạn mức gói đều là của Claude), khoảng trống EEA/Anh/Thuỵ Sĩ khiến không phải ai cũng thử được, và "chủ động trong công việc" là thứ dễ chịu khi mô hình phê duyệt đúng và khó chịu khi nó sai.

**Trang sản phẩm:** [claude.com/product/claude-duet](https://claude.com/product/claude-duet)
**Thông báo:** [Work has a new rhythm with Claude Duet](https://claude.com/resources/articles/claude-duet-waitlist-lifted)
