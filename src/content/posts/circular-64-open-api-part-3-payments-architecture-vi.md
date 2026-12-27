---
title: "Thông tư 64: luồng thanh toán và kiến trúc ngân hàng"
description: "Luồng thanh toán Redirect và Decoupled theo Thông tư 64, xử lý timeout và giao dịch trùng, cùng những gì ngân hàng cần xây phía sau API gateway."
published: 2027-01-18T01:00:00.000Z
pubDate: 2027-01-18T01:00:00.000Z
slug: circular-64-open-api-part-3-payments-architecture-vi
tags:
  - Open API
  - Open Banking
  - Thông tư 64
  - Thanh toán
  - API Gateway
  - Node.js
category: Integration
lang: vi
series:
  name: "Open API theo Thông tư 64"
  order: 3
  total: 3
---

[Phần 1](/vi/posts/circular-64-open-api-part-1-requirements-vi/) nói về quy định, [Phần 2](/vi/posts/circular-64-open-api-part-2-oauth-jws-vi/) xây luồng xin đồng ý và bộ ký. Phần cuối này nói về việc chuyển tiền, trước hết từ phía bên thứ ba, sau đó từ phía ngân hàng.

Nhắc lại trước khi bắt đầu: theo khoản 3 Điều 5, ngân hàng chỉ được mở API thanh toán cho ngân hàng khác và tổ chức cung ứng dịch vụ trung gian thanh toán.

---

## Hai cách để khách hàng xác nhận

Mọi khoản thanh toán đều có chung khung: **khởi tạo → khách hàng xác nhận → submit**. Khởi tạo chưa làm tiền di chuyển, khách hàng xác nhận cũng chưa. Chỉ `/v1/payments/submit` mới thực hiện việc đó.

Hai luồng khác nhau ở nơi khách hàng xác nhận:

| | Redirect | Decoupled |
| --- | --- | --- |
| Khách hàng xác nhận | Trên trang của ngân hàng, sau khi được chuyển hướng | Trong ứng dụng của ngân hàng |
| Bằng chứng bạn nhận | Code, đổi lấy token `PIS` | `consentId` |
| Thời hạn | Tối đa 300 giây, dùng một lần | 300 giây |
| Gọi `submit` bằng | Chính token `PIS` đó | Token `client_credentials` + `consentId` |
| Hợp với | Web di động, app sang app | Máy tính, khi điện thoại là thiết bị thứ hai |

```mermaid
sequenceDiagram
    actor C as Khách hàng
    participant T as TPP
    participant B as Ngân hàng
    C->>T: Thanh toán
    T->>B: POST /v1/payments (token client_credentials)
    B-->>T: paymentId, consentStatus = AWAITTING_AUTH
    alt Redirect
        T->>C: Chuyển tới /authorize (request JWT chứa paymentId)
        C->>B: Đăng nhập, kiểm tra thông tin, xác nhận
        B->>T: Chuyển hướng về kèm code
        T->>B: POST /token
        B-->>T: access_token PIS (300 giây, dùng một lần)
        T->>B: POST /v1/payments/submit
    else Decoupled
        C->>B: Mở ứng dụng ngân hàng và xác nhận
        B->>T: POST /v1/update-consent (consentId, 300 giây)
        T-->>B: Success
        T->>B: POST /v1/payments/submit (consentId)
    end
    B-->>T: Trạng thái ISO 20022
    opt Không nhận được phản hồi
        T->>B: POST /v1/payments/status
        B-->>T: Trạng thái ISO 20022
    end
    T->>C: Hiển thị kết quả
```

---

## Luồng Redirect: khác gì so với Phần 2

Lệnh gọi `/authorize` giống như khi xin dữ liệu tài khoản, trừ ba điểm:

- `scope` là `PIS`.
- `response_type` mặc định là `code id_token`, tức hybrid flow của OpenID Connect.
- Có thêm tham số `request` chứa một JWT đã ký, bên trong có `paymentId`. Nhờ vậy trang đăng nhập gắn với đúng một khoản thanh toán.

`code id_token` có một cái bẫy. Trong OpenID Connect, kết quả của hybrid flow mặc định được trả về trong **fragment** của URL (`#code=…`), và trình duyệt không bao giờ gửi fragment lên máy chủ. Callback viết theo Phần 2 sẽ chỉ thấy query string rỗng. Hãy hỏi ngân hàng trả giá trị trong query hay fragment trước khi viết phần xử lý.

Token nhận được chỉ dùng một lần. Nếu `submit` bị timeout, token đó coi như đã dùng, nên bạn không thể gửi lại request. Thay vào đó, hãy hỏi trạng thái bằng token `client_credentials`.

---

## Luồng Decoupled bằng code

Module này dùng lại `client.mjs`, `oauth.mjs` và `jws.mjs` ở Phần 2. `db` ở đây là một `Map` cho ngắn gọn. Khi chạy thật, đó là một bảng, và mỗi lần đổi trạng thái là một câu `UPDATE … WHERE state = …` có điều kiện.

```js
// payment.mjs
import { callBank, now } from "./client.mjs";
import { clientToken } from "./oauth.mjs";
import { signDetached, verifyDetached } from "./jws.mjs";

export async function initiate(cfg, db, order) {
  // Save our own ID BEFORE calling the bank, so a crash leaves a trace
  const p = { txId: order.txId, state: "CREATED", paymentId: null };
  db.set(p.txId, p);
  const { access_token } = await clientToken(cfg, "PIS");
  const r = await callBank(cfg, {
    method: "POST", path: "/payments", token: access_token,
    body: {
      instructionIdentification: p.txId, // max 50 characters
      debtor: order.debtor, // { name, accountId, bankCode }
      remittanceInformation: order.note, // max 255 characters
      instructedAmount: { value: order.amount, currency: "VND" },
      requestedExecutionDate: now(),
    },
  });
  p.paymentId = r.paymentId;
  p.state = "AWAITING_CUSTOMER";
  return p;
}

// Endpoint the BANK calls on your side: POST /v1/update-consent
export function onUpdateConsent(cfg, db, headers, rawBody, enqueue) {
  if (!verifyDetached(rawBody, headers["jws-signature"], cfg.bankKeys))
    return { status: 401, body: '{"code":"JWS_SIGNATURE_UNVERIFIED","description":""}' };

  const m = JSON.parse(rawBody);
  const p = [...db.values()].find((x) => x.paymentId === m.paymentId);
  if (!p) return { status: 400, body: '{"code":"PAYMENTID_NOT_EXISTED","description":""}' };

  if (p.state === "AWAITING_CUSTOMER") { // a repeated callback changes nothing
    if (m.consentStatus === "AUTHORISED") {
      p.state = "AUTHORISED";
      p.consentId = m.consentId;
      p.consentDeadline = Date.now() + m.expireIn * 1000;
      enqueue(p.txId); // submit in a worker, answer the bank now
    } else {
      p.state = m.consentStatus; // REJECTED or CANCEL
    }
  }
  const body = '{"message":"Success"}';
  return {
    status: 200, body,
    headers: {
      "Content-Type": "application/json",
      "Request-ID": headers["request-id"],
      "Request-DateTime": headers["request-datetime"],
      "JWS-Signature": signDetached(body, cfg.signer),
    },
  };
}

export async function submit(cfg, db, txId) {
  const p = db.get(txId);
  if (p.state !== "AUTHORISED") return p; // never submit twice
  if (Date.now() > p.consentDeadline) { p.state = "CONSENT_EXPIRED"; return p; }
  const { access_token } = await clientToken(cfg, "PIS");
  p.state = "SUBMITTED"; // persist before the call
  try {
    const r = await callBank(cfg, {
      method: "POST", path: "/payments/submit", token: access_token,
      body: { paymentId: p.paymentId, consentId: p.consentId },
    });
    applyStatus(p, r.status);
  } catch (e) {
    // 4xx: the bank refused it. Anything else: the money MAY have moved.
    if (e.status >= 400 && e.status < 500) { p.state = "FAILED"; p.reason = e.code; }
    else p.state = "UNKNOWN";
  }
  return p;
}

export async function reconcile(cfg, db, txId) {
  const p = db.get(txId);
  if (!["SUBMITTED", "UNKNOWN", "PROCESSING"].includes(p.state)) return p;
  const { access_token } = await clientToken(cfg, "PIS");
  const r = await callBank(cfg, {
    method: "POST", path: "/payments/status", token: access_token,
    body: { paymentId: p.paymentId },
  });
  applyStatus(p, r.status);
  return p;
}

// Agree this mapping with each bank: the Circular only says "ISO 20022"
function applyStatus(p, code) {
  p.bankStatus = code;
  if (code === "ACSC" || code === "ACCC") p.state = "SETTLED";
  else if (code === "RJCT" || code === "CANC") p.state = "FAILED";
  else p.state = "PROCESSING";
}
```

Đoạn code này đã được chạy thử với ngân hàng giả lập trong các tình huống: callback bị lặp, callback bị sửa nội dung, gọi `submit` lần nữa và mất kết nối giữa chừng khi đang `submit`. Trong mọi trường hợp, ngân hàng chỉ nhận đúng một request submit.

---

## Năm nguyên tắc phía sau đoạn code

**1. Lưu mã của mình trước khi gọi.** `instructionIdentification` được tạo và lưu đầu tiên. Nếu tiến trình chết giữa chừng, bạn vẫn biết đã có một lần thanh toán.

**2. Timeout không phải là thất bại.** Khi `submit` không có phản hồi, giao dịch có thể đã thành công. Trạng thái chuyển thành `UNKNOWN`, không phải `FAILED`, rồi bạn gọi `/v1/payments/status`. Đây đúng là mục đích Thông tư đặt ra cho endpoint này.

**3. Không bao giờ submit hai lần.** Đặc tả không nói lần `submit` thứ hai sẽ ra sao. Khi ngân hàng chưa xác nhận bằng văn bản rằng lệnh này idempotent, hãy coi như nó có thể trừ tiền hai lần.

**4. Callback có thể đến hai lần, đến muộn hoặc không đến.** Lần lặp lại không được làm thay đổi gì. Nếu không nhận được, hãy hỏi `/v1/get-consent`. Tôi sẽ bắt đầu sau khoảng 10 giây, giãn dần ra và dừng khi hết thời hạn thanh toán do bạn đặt.

**5. Trả lời trước, submit sau.** Phần xử lý callback đẩy việc vào queue rồi trả lời ngay. Nhưng `consentId` chỉ sống 300 giây, nên hãy dành worker riêng cho queue này và cảnh báo khi bị chậm.

### Các trạng thái

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> AWAITING_CUSTOMER: nhận paymentId
    AWAITING_CUSTOMER --> AUTHORISED: nhận consentId
    AWAITING_CUSTOMER --> REJECTED
    AWAITING_CUSTOMER --> CANCEL
    AUTHORISED --> CONSENT_EXPIRED: quá 300 giây
    AUTHORISED --> SUBMITTED
    SUBMITTED --> SETTLED
    SUBMITTED --> FAILED
    SUBMITTED --> PROCESSING
    SUBMITTED --> UNKNOWN: timeout hoặc 5xx
    UNKNOWN --> SETTLED: hỏi trạng thái
    UNKNOWN --> FAILED: hỏi trạng thái
    UNKNOWN --> PROCESSING: hỏi trạng thái
    PROCESSING --> SETTLED
    PROCESSING --> FAILED
```

Chạy `reconcile` định kỳ cho mọi giao dịch ở `SUBMITTED`, `UNKNOWN` và `PROCESSING`. Giao dịch chưa ngã ngũ sau thời gian đã thỏa thuận thì chuyển cho người xử lý, kèm `Request-ID`. Đối soát hằng ngày với sao kê ngân hàng là lưới an toàn cuối cùng.

Với các trạng thái này, khách hàng nên thấy "Chúng tôi đang kiểm tra giao dịch", đừng bao giờ là "Thất bại, vui lòng thử lại".

---

## Tóm tắt luồng nạp ví điện tử

`/v1/cash-in` theo cùng khuôn mẫu, có thêm `ewalletToken` được tạo khi khách hàng liên kết ví. Trường `authenType` trong response cho biết bạn phải đi đường nào:

- `OTP`: ngân hàng gửi mã cho khách hàng, họ nhập vào ứng dụng *của bạn*, bạn chuyển sang `/v1/verify-otp-cash-in` và nhận `consentId`.
- `DECOUPLED`: như phần trên.
- `NONE`: không cần xác nhận thêm, gọi thẳng `/v1/submit-cash-in`.

Tuyệt đối không ghi log hay lưu OTP. `/v1/cash-out` chỉ là một lệnh duy nhất, không có bước xác nhận. Response của nó không có `paymentId`, và danh mục cũng không có endpoint hỏi trạng thái cho lệnh rút. Hãy thống nhất với ngân hàng cách xử lý khi lệnh này timeout, vì đặc tả không đề cập.

---

## Phía ngân hàng

Giờ đến nửa còn lại. Phần lớn hệ thống core banking không được thiết kế để ra thẳng internet, ký JSON hay theo dõi sự đồng ý của khách hàng. Những việc đó thuộc về một lớp nằm giữa core và bên ngoài.

```mermaid
flowchart LR
    T["TPP"] -->|"mTLS + JWS"| G["API Gateway"]
    subgraph Bank["Ngân hàng"]
        G --> A["Auth Server: OAuth, PKCE"]
        G --> S["Open API service"]
        A --> CS["Consent service"]
        S --> CS
        S --> P["Kho trạng thái thanh toán"]
        S --> I["Lớp tích hợp / ESB"]
        I --> K["Core banking"]
        G --> L["Audit log"]
        S --> L
        CB["Bộ gửi callback"] --> L
        P --> CB
    end
    CB -->|"update-consent"| T
```

Sơ đồ này là gợi ý của tôi. Thông tư đặt ra nghĩa vụ, không quy định kiến trúc. Hai bên khớp với nhau như sau:

| Thông tư 64 | Thành phần |
| --- | --- |
| Giới hạn truy vấn tự động (khoản 9 Điều 11) | Gateway + consent service |
| Phát hiện, ngăn chặn truy cập bất thường (điểm a khoản 12 Điều 11) | Gateway, hệ thống giám sát |
| Ghi toàn bộ nhật ký, 3 tháng + sao lưu 1 năm (điểm b khoản 12 Điều 11) | Audit log |
| Khách hàng tra cứu, rút lại đồng ý (khoản 5 Điều 11) | Consent service + ứng dụng ngân hàng |
| Truy vấn tối đa 180 ngày (khoản 6 Điều 11) | Consent service, thời hạn refresh token |
| Cập nhật, thu hồi quyền của bên thứ ba (khoản 11 Điều 11) | Auth server, gateway |
| Hệ thống thử nghiệm (Điều 9) | Một bản riêng của toàn hệ thống, dùng dữ liệu giả |

### Gateway

Kiểm tra theo thứ tự, việc nhẹ làm trước: TLS và chứng thư của client, token, scope, header bắt buộc, giới hạn tần suất, rồi mới đến chữ ký. Hãy trả đúng mã lỗi của Thông tư (`REQUEST_ID_REQUIRED`, `JWS_SIGNATURE_UNVERIFIED`…) thay cho trang lỗi mặc định của sản phẩm gateway.

Có hai cấu hình hay gây rắc rối. Mọi policy định dạng lại JSON đều làm hỏng chữ ký. Và nếu gateway ký response thì việc ký phải là bước *cuối cùng*, sau mọi thay đổi khác trên body.

### Giới hạn tần suất

Nên giới hạn ở hai mức: theo bên thứ ba để bảo vệ hệ thống, và **theo từng sự đồng ý của khách hàng** để đáp ứng khoản 9 Điều 11. Nếu chỉ giới hạn theo bên thứ ba, một ứng dụng vẫn có thể truy vấn liên tục cùng một khách hàng cả ngày.

Thông tư không đưa ra con số, và bảng mã lỗi cũng không có mục cho trường hợp này. Tôi đề xuất trả HTTP 429 kèm header `Retry-After`, body theo đúng dạng `{ "code", "description" }` của Thông tư, và ghi rõ trong tài liệu kết nối.

### Consent service

Hãy lưu sự đồng ý thành một bản ghi riêng, đừng coi nó là phần đi kèm của token: khách hàng, bên thứ ba, scope, thời điểm đồng ý, thời điểm hết hạn, thời điểm rút lại và nguyên văn nội dung khách hàng đã thấy. Mọi lệnh lấy dữ liệu đều kiểm tra bản ghi này.

Việc rút lại phải hoạt động từ cả hai phía. Khi khách hàng rút lại trên ứng dụng ngân hàng, hãy thu hồi refresh token và mọi access token còn hiệu lực. Nếu access token là JWT tự chứa thông tin, nó vẫn dùng được cho đến khi hết hạn, có thể tới một giờ. Kiểm tra sự đồng ý ở mỗi lần gọi sẽ bịt được khoảng hở đó.

### Bảo vệ core

- Cache lãi suất và tỷ giá (`INF`). Dữ liệu này giống nhau với mọi người, không cần gọi vào core.
- Đặt timeout ở từng lớp, lớp trong ngắn hơn lớp ngoài, để gateway kịp trả `504 GATEWAY_TIMEOUT` rõ ràng thay vì để bên thứ ba chờ vô hạn.
- Thêm circuit breaker để lưu lượng Open API không làm chậm chi nhánh và ứng dụng của chính ngân hàng.
- Đặt ràng buộc duy nhất trên (`TPP-ID`, `instructionIdentification`) và chỉ cho mỗi `paymentId` submit một lần. Request lặp lại thì trả về kết quả của lần đầu.

Nếu ngân hàng đã có ESB, nó nằm ở lớp tích hợp này. [Lịch sử và vai trò của ESB có trong bài viết này](/vi/posts/enterprise-service-bus-history-birth-and-evolution-vi/).

### Audit log

Thông tư yêu cầu ghi nhật ký *toàn bộ* việc sử dụng Open API từ bên thứ ba. Dưới đây là một điểm khởi đầu với PostgreSQL:

```sql
CREATE TABLE openapi_audit (
  id             bigint GENERATED ALWAYS AS IDENTITY,
  received_at    timestamptz  NOT NULL,
  direction      varchar(3)   NOT NULL, -- IN: TPP calls us, OUT: we call the TPP
  request_id     varchar(60),           -- NULL when the caller forgot it
  tpp_id         varchar(15),
  client_id      varchar(50),
  scope          varchar(10),
  endpoint       varchar(100) NOT NULL,
  consent_ref    varchar(64),           -- which agreement allowed this call
  payment_id     varchar(35),
  account_masked varchar(34),           -- ******6789, never the full number
  http_status    smallint     NOT NULL,
  error_code     varchar(60),
  body_sha256    char(64),              -- proves what was sent, stores no data
  jws_signature  text,
  duration_ms    integer,
  PRIMARY KEY (id, received_at)
) PARTITION BY RANGE (received_at);     -- drop old months cheaply

CREATE INDEX ON openapi_audit (request_id);
```

Lưu mã băm thay cho body giúp bạn chứng minh được nội dung đã gửi mà không tạo thêm một bản sao dữ liệu tài chính của khách hàng. Có thể ghi bất đồng bộ, nhưng phải qua một queue bền vững: mất một dòng là mất một phần bằng chứng.

---

## Trước khi chạy thật

**Bên thứ ba**

- [ ] `submit` không thể chạy hai lần cho một khoản thanh toán, kể cả khi có hai worker.
- [ ] Ngắt mạng giữa lúc `submit` thì trạng thái là `UNKNOWN`, sau đó được giải quyết qua `status`.
- [ ] Callback lặp lại không thay đổi gì. Callback không có chữ ký bị từ chối.
- [ ] Đối soát chạy đều và có người nhận cảnh báo.

**Ngân hàng**

- [ ] Hệ thống thử nghiệm và danh mục API đã công khai trên website chính thức.
- [ ] Rút lại đồng ý thì lệnh lấy dữ liệu ngay sau đó bị chặn.
- [ ] Giới hạn tần suất theo từng sự đồng ý, không chỉ theo bên thứ ba.
- [ ] Từ một `Request-ID` bất kỳ truy ra được giao dịch trong core.
- [ ] Đã thử khôi phục log từ bản sao lưu một năm, không chỉ cấu hình.
- [ ] Hồ sơ an toàn cấp độ 3 và bằng chứng ISO 27001 hoặc TCVN 11930 đã sẵn sàng.

---

## Kết lại

Thông tư 64 tạo ra một điểm xuất phát chung cho Việt Nam: cùng endpoint, cùng header, cùng cách ký ở mọi ngân hàng. Những điều nó để ngỏ như giao dịch trùng, giới hạn tần suất, trạng thái chờ và xoay vòng khóa mới là nơi quyết định tích hợp thành công hay thất bại. Hãy chốt chúng sớm bằng văn bản, và coi mỗi lần timeout trong thanh toán là một câu hỏi, chưa phải câu trả lời.

---

## Tài liệu tham khảo

- [Thông tư 64/2024/TT-NHNN, bản Công báo (PDF)](https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2024/12/44057/54671-1-2025301-30264-2024-tt-nhnn.pdf)
- [OpenID Connect Core 1.0: Hybrid Flow](https://openid.net/specs/openid-connect-core-1_0.html#HybridFlowAuth)
- [ISO 20022 External Code Sets](https://www.iso20022.org/catalogue-messages/additional-content-messages/external-code-sets)
- [RFC 8705: OAuth 2.0 Mutual-TLS](https://www.rfc-editor.org/rfc/rfc8705)
- [RFC 6585: HTTP 429 Too Many Requests](https://www.rfc-editor.org/rfc/rfc6585)
