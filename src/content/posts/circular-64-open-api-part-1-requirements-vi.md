---
title: "Thông tư 64 về Open API: bản đồ cho developer"
description: "Thông tư 64/2024/TT-NHNN yêu cầu developer làm gì: endpoint, header, thời hạn token, tiêu chuẩn bảo mật, các mốc thời gian và điểm cần chốt sớm."
published: 2027-01-04T01:00:00.000Z
pubDate: 2027-01-04T01:00:00.000Z
slug: circular-64-open-api-part-1-requirements-vi
tags:
  - Open API
  - Open Banking
  - Thông tư 64
  - Tích hợp ngân hàng
  - OAuth 2.0
category: Integration
lang: vi
series:
  name: "Open API theo Thông tư 64"
  order: 1
  total: 3
---

Thông tư 64/2024/TT-NHNN là bộ quy định của Ngân hàng Nhà nước về Open API trong ngành ngân hàng. Phần lớn bài viết về Thông tư này dừng ở mức chính sách. Phần hữu ích nhất cho developer lại nằm ở hai phụ lục: tên endpoint, header bắt buộc, thời hạn token và mã lỗi đều được ghi rõ.

Loạt bài ba phần này chuyển văn bản đó thành thứ có thể code được:

1. **Bài này:** Thông tư yêu cầu gì và còn để ngỏ điều gì.
2. **Phần 2:** lấy sự đồng ý của khách hàng, OAuth 2.0 với PKCE và ký request bằng detached JWS, kèm code chạy được.
3. **Phần 3:** khởi tạo thanh toán, xử lý khi có lỗi và những gì ngân hàng phải xây phía sau gateway.

> Đây là cách đọc của người làm kỹ thuật dựa trên bản đăng Công báo, không phải tư vấn pháp lý. Chỗ nào là khuyến nghị của riêng tôi, tôi sẽ nói rõ. Hãy kiểm tra lại văn bản gốc và các sửa đổi sau này (nếu có) trước khi chốt thiết kế.

---

## Thông tư có áp dụng cho bạn không?

Thông tư áp dụng cho ngân hàng thương mại, ngân hàng hợp tác xã, chi nhánh ngân hàng nước ngoài, cùng các tổ chức, cá nhân liên quan đến việc triển khai dịch vụ qua Open API (Điều 2). Ba định nghĩa sau quyết định tích hợp của bạn có thuộc phạm vi hay không:

- **Open API** là tập hợp API ngân hàng cung cấp để bên thứ ba trực tiếp kết nối, xử lý dữ liệu nhằm phục vụ khách hàng.
- **Khách hàng** là *cá nhân* sử dụng dịch vụ của ngân hàng. Doanh nghiệp không phải là "khách hàng" theo nghĩa này.
- **Bên thứ ba** (TPP) là tổ chức hoặc ngân hàng khác có hợp đồng với ngân hàng. Không có hợp đồng thì không kết nối.

Hai loại kết nối được loại trừ rõ ràng (Điều 1): API ngân hàng phục vụ nghiệp vụ nội bộ của chính một tổ chức, và kết nối với tổ chức chủ trì hệ thống bù trừ điện tử.

---

## Các mốc thời gian

| Thời điểm | Nội dung |
| --- | --- |
| 31/12/2024 | Ban hành Thông tư |
| 01/03/2025 | Có hiệu lực |
| Trước 01/07/2025 | Ngân hàng đã kết nối với bên thứ ba gửi danh mục API và kế hoạch chi tiết cho Ngân hàng Nhà nước |
| **Trước 01/03/2027** | Chính các ngân hàng đó phải tuân thủ đầy đủ |

Mốc tháng 3/2027 là điều khoản chuyển tiếp (Điều 15), dành cho ngân hàng *đã* phục vụ khách hàng cá nhân qua API với bên thứ ba từ trước ngày Thông tư có hiệu lực. Văn bản không cho thời gian ân hạn tương tự với kết nối được triển khai sau ngày 01/03/2025.

---

## Hai loại API, hai bộ quy định

- **Open API cơ bản** được liệt kê tại Điều 6. Loại này phải tuân thủ cả Phụ lục 01 (đặc tả endpoint) *lẫn* Phụ lục 02 (tiêu chuẩn kỹ thuật).
- **Open API khác** là mọi API còn lại mà ngân hàng muốn cung cấp. Loại này chỉ phải theo Phụ lục 02.

Ví dụ, nếu bạn làm API cho sản phẩm tiết kiệm thì được tự thiết kế endpoint, nhưng tiêu chuẩn dữ liệu và bảo mật vẫn áp dụng.

Các API cơ bản chia thành bốn scope:

| Scope | Mục đích | Token sử dụng |
| --- | --- | --- |
| `INF` | Lãi suất, tỷ giá | `client_credentials` |
| `AIS` | Tài khoản và giao dịch của khách hàng | `authorization_code` + PKCE |
| `PIS` | Khởi tạo thanh toán | `client_credentials`, thêm `authorization_code` ở luồng Redirect |
| `EWLTS` | Nạp, rút ví điện tử | `client_credentials` |

`PIS` và `EWLTS` bị giới hạn: ngân hàng chỉ được mở cho ngân hàng khác và tổ chức cung ứng dịch vụ trung gian thanh toán (khoản 3 Điều 5). Ứng dụng fintech thông thường hay cửa hàng online không được gọi trực tiếp.

---

## Danh sách endpoint

Đây là toàn bộ danh mục trong Phụ lục 01.

**Lấy sự đồng ý và token**

| Endpoint | Method | Mục đích |
| --- | --- | --- |
| `/authorize` | GET | Khách hàng đăng nhập tại ngân hàng và đồng ý |
| `/token` | POST | Lấy hoặc làm mới access token |
| `/revoke` | POST | Thu hồi token (RFC 7009) |

**INF và AIS**

| Endpoint | Method | Mục đích |
| --- | --- | --- |
| `/v1/interestrate?currency=` | GET | Lãi suất |
| `/v1/exchangerate?currency=` | GET | Tỷ giá |
| `/v1/accounts` | GET | Danh sách tài khoản |
| `/v1/accounts/information` | POST | Thông tin một tài khoản, gồm số dư |
| `/v1/accounts/transactions` | POST | Lịch sử giao dịch, có phân trang |

**PIS**

| Endpoint | Method | Mục đích |
| --- | --- | --- |
| `/v1/payments` | POST | Khởi tạo thanh toán |
| `/v1/payments/submit` | POST | Xác nhận và thực hiện thanh toán |
| `/v1/payments/status` | POST | Hỏi kết quả giao dịch |
| `/v1/get-consent` | POST | Hỏi khách hàng đã xác nhận chưa (Decoupled) |
| `/v1/update-consent` | POST | **Ngân hàng gọi sang bạn** để báo kết quả đó (Decoupled) |

**EWLTS**

| Endpoint | Method | Mục đích |
| --- | --- | --- |
| `/v1/cash-in` | POST | Bắt đầu nạp ví |
| `/v1/verify-otp-cash-in` | POST | Kiểm tra OTP của khách hàng |
| `/v1/get-consent-cash-in` | POST | Hỏi khách hàng đã xác nhận chưa |
| `/v1/update-consent-cash-in` | POST | **Ngân hàng gọi sang bạn** |
| `/v1/submit-cash-in` | POST | Thực hiện nạp ví |
| `/v1/get-status-cash-in` | POST | Hỏi kết quả giao dịch |
| `/v1/cash-out` | POST | Rút tiền khỏi ví |

Truy vấn tài khoản dùng `POST` vì số tài khoản nằm trong body, nhờ vậy không lộ ra URL hay access log.

---

## Header cần có trong mỗi lần gọi

| Header | Bắt buộc | Giá trị |
| --- | --- | --- |
| `Content-Type` | Có | `application/json` |
| `Authorization` | Có | `Bearer {access_token}` (RFC 6750) |
| `Request-DateTime` | Có | `yyyy-MM-ddTHH:mm:ssZ`, giờ UTC |
| `Request-ID` | Có | Duy nhất cho mỗi request, tối đa 60 ký tự, thường là UUID |
| `Provider-ID` | Có | Mã ngân hàng do Ngân hàng Nhà nước cấp, tối đa 8 ký tự |
| `TPP-ID` | Có | Mã số thuế của bạn, tối đa 15 ký tự |
| `JWS-Signature` | Có, khi request có body | Detached JWS |
| `Client-ID` | Không | `client_id` của bạn |
| `PSU-IP-Address`, `PSU-User-Agent`, `PSU-Device-OS` | Không | Thông tin thiết bị của khách hàng |

Response trả lại đúng `Request-ID` và `Request-DateTime` bạn đã gửi, kèm `JWS-Signature` của ngân hàng. Response của các request `GET` cũng có chữ ký, dù bạn không ký request.

Lưu ý tên header: là `Request-ID`, không phải `X-Request-ID` thường gặp. Các lệnh ngân hàng gọi sang bạn có danh sách header ngắn hơn, không có `TPP-ID`.

---

## Các thời hạn phải tính khi thiết kế

| Thành phần | Giới hạn |
| --- | --- |
| Authorization code | 180 giây, dùng một lần |
| Access token `client_credentials` | Tối đa 3.600 giây |
| Access token `AIS` | Tối đa 3.600 giây |
| Access token `PIS` luồng Redirect | Tối đa 300 giây, **dùng một lần** |
| Refresh token | Chỉ có ở `AIS`, theo thời hạn đồng ý |
| `consentId` | 300 giây |
| Sự đồng ý chia sẻ dữ liệu | Tối đa 180 ngày, trừ khi khách hàng và ngân hàng thỏa thuận khác |

Hãy đọc giá trị `expires_in` ngân hàng trả về, đừng viết cứng 3.600. Thông tư chỉ đặt mức trần, ngân hàng có thể chọn ngắn hơn.

---

## Tiêu chuẩn bắt buộc và khuyến nghị

| Nhóm | Bắt buộc | Khuyến nghị |
| --- | --- | --- |
| Kiến trúc, định dạng | REST, JSON | SOAP, XML cho API "khác" |
| Dữ liệu | ISO 4217, RFC 3339 | ISO 20022, ISO 8583 hoặc OFX cho API "khác" |
| Xác thực, ủy quyền | RFC 6749, RFC 6750, RFC 7636 (PKCE) | Kết hợp OpenID Connect khi phù hợp |
| Giao vận | HTTPS, TLS 1.2 trở lên | mTLS |
| Chữ ký | JWS (RFC 7515), RSA từ 2048 bit, ECDSA từ 256 bit | Thuật toán cụ thể: RSA PKCS #1 v2.1+, ECDSA |
| Mã hóa | – | AES, RSAES-OAEP, ECC, JWE |
| An toàn hệ thống | ISO 27001:2022 hoặc TCVN 11930:2017 | – |

Các API thanh toán cơ bản còn trả trạng thái giao dịch bằng mã bốn chữ cái theo ISO 20022.

Ngoài ra, hệ thống Open API của ngân hàng phải đạt tối thiểu **cấp độ 3** về an toàn hệ thống thông tin (khoản 4 Điều 11). Hệ thống của bên thứ ba cũng phải được đánh giá, xác định cấp độ, và đây là điều khoản bắt buộc trong hợp đồng (khoản 6 Điều 8).

---

## Những nghĩa vụ sẽ thành tính năng

Có những nghĩa vụ nghe như chuyện pháp lý nhưng cuối cùng lại nằm trong backlog của bạn.

**Nếu bạn là bên thứ ba** (Điều 12):

- Màn hình online để khách hàng tra cứu dữ liệu đã đồng ý chia sẻ và rút lại sự đồng ý.
- Thông báo điều khoản và hướng dẫn sử dụng dịch vụ.
- Quy trình quản lý rủi ro, chăm sóc khách hàng, khiếu nại, tranh chấp và hoạt động liên tục.
- Báo kịp thời cho ngân hàng khi có sự cố hoặc sai lệch dữ liệu.

**Nếu bạn ở phía ngân hàng** (Điều 9 và Điều 11):

- Công khai thông tin hệ thống thử nghiệm và danh mục Open API trên website chính thức trước khi kết nối chính thức.
- Công cụ tra cứu và rút lại sự đồng ý cho khách hàng.
- Giải pháp giới hạn số lần truy vấn *tự động* thông tin khách hàng.
- Hệ thống giám sát để phát hiện, ngăn chặn truy cập bất thường.
- Nhật ký toàn bộ việc sử dụng của bên thứ ba, giữ tối thiểu 3 tháng và sao lưu tối thiểu 1 năm.

Còn một giới hạn rất dễ bỏ sót. Phụ lục 01 ghi nhóm API `AIS` **chỉ áp dụng với các truy vấn mà khách hàng chủ động thực hiện trên ứng dụng của TPP**. Một job chạy mỗi đêm để cập nhật số dư của mọi người dùng không khớp với câu này, kể cả khi refresh token còn hạn.

Quy định về dữ liệu cá nhân cũng áp dụng. Thông tư dẫn chiếu Nghị định 13/2023, nhưng nghị định này đã được thay thế từ ngày 01/01/2026, khi Luật Bảo vệ dữ liệu cá nhân (91/2025/QH15) và Nghị định 356/2025 có hiệu lực. Hãy thiết kế màn hình xin đồng ý theo quy định mới.

---

## Mười câu cần hỏi ngân hàng

Đặc tả nói rõ các tham số của nó là mức tối thiểu, và vẫn có khoảng trống. Đọc kỹ văn bản, đây là những điểm tôi sẽ chốt bằng văn bản trước khi code:

1. **Đường dẫn gốc.** Nguyên tắc chung ghi `https://<domain>/api/v1/…`, bảng đặc tả lại ghi `/v1/…`, còn `/authorize`, `/token`, `/revoke` không có phiên bản. URL thật là gì?
2. **Khóa ký.** Trao đổi và xoay vòng public key thế nào? `kid` chứa gì?
3. **Thuật toán ký.** RSA hay ECDSA, chính xác là `alg` nào?
4. **Chữ ký khi lỗi.** Response lỗi có được ký không?
5. **Giới hạn tần suất.** Ngân hàng phải giới hạn truy vấn tự động, nhưng bảng mã lỗi không có HTTP 429. Khi vượt ngưỡng bạn nhận được gì?
6. **Gửi trùng.** Gửi hai lần cùng một `instructionIdentification` thì sao? Không có mã lỗi nào cho trường hợp này.
7. **Đang chờ xác nhận.** `get-consent` chỉ có `AUTHORISED`, `REJECTED` và `CANCEL`. Khi khách hàng chưa quyết định thì trả về gì?
8. **Mã lỗi OAuth.** Thông tư viết hoa (`INVALID_REQUEST`), RFC 6749 viết thường. Bảng cũng thiếu `invalid_grant`, mã chuẩn khi code hết hạn. Thực tế ngân hàng trả mã nào?
9. **Trạng thái thanh toán.** Dùng những mã ISO 20022 nào, mã nào là cuối cùng?
10. **Chính tả trong đặc tả.** Văn bản ghi `AWAITTING_AUTH` với hai chữ T, và `expireIn` bên cạnh `expires_in` của OAuth. Ngân hàng có làm đúng từng chữ không?

---

## Checklist cho tuần đầu tiên

- [ ] Xác nhận giấy phép và hợp đồng cho phép dùng scope nào.
- [ ] Nhận `client_id`, `client_secret`, `Provider-ID` và quyền vào sandbox.
- [ ] Tạo cặp khóa ký và trao đổi public key.
- [ ] Gửi mười câu hỏi ở trên.
- [ ] Đồng bộ đồng hồ máy chủ. Nhiều thời hạn chỉ có 180 đến 300 giây.
- [ ] Quyết định nơi mã hóa và lưu refresh token.
- [ ] Đưa ngay màn hình "dữ liệu đã chia sẻ" và "rút lại đồng ý" vào thiết kế.

Ở Phần 2, chúng ta sẽ viết code: luồng lấy sự đồng ý với PKCE, bộ ký detached JWS và lần gọi `/v1/accounts` đầu tiên.

---

## Tài liệu tham khảo

- [Thông tư 64/2024/TT-NHNN, bản Công báo (PDF)](https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2024/12/44057/54671-1-2025301-30264-2024-tt-nhnn.pdf)
- [RFC 6749: OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749)
- [RFC 7636: PKCE](https://www.rfc-editor.org/rfc/rfc7636)
- [RFC 7515: JSON Web Signature](https://www.rfc-editor.org/rfc/rfc7515)
- [Luật Bảo vệ dữ liệu cá nhân và văn bản hướng dẫn, LuatVietnam](https://luatvietnam.vn/legal-updates/the-latest-law-on-personal-data-protection-and-the-guiding-documents-892-106778-article.html)
