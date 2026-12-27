---
title: "Thông tư 64: code OAuth, PKCE và detached JWS"
description: "Tự xây luồng truy vấn tài khoản theo Thông tư 64 bằng Node.js: xin đồng ý của khách hàng, làm mới token, ký detached JWS và gọi API an toàn."
published: 2027-01-11T01:00:00.000Z
pubDate: 2027-01-11T01:00:00.000Z
slug: circular-64-open-api-part-2-oauth-jws-vi
tags:
  - Open API
  - Open Banking
  - Thông tư 64
  - OAuth 2.0
  - JWS
  - Node.js
category: Integration
lang: vi
series:
  name: "Open API theo Thông tư 64"
  order: 2
  total: 3
---

[Phần 1](/vi/posts/circular-64-open-api-part-1-requirements-vi/) đã vẽ bản đồ những gì Thông tư 64 yêu cầu. Giờ chúng ta viết phần của bên thứ ba: đưa khách hàng sang ngân hàng, lấy token, ký request và đọc danh sách tài khoản.

Code dùng Node.js 22 thuần, không cần thư viện, để bạn thấy rõ từng bước. Code đã được chạy thử với một ngân hàng giả lập nhỏ, chữ ký được đối chiếu bằng thư viện độc lập `jose`. Tuy vậy, code chưa chạy với ngân hàng thật, nên hãy chuẩn bị điều chỉnh đôi chút cho từng nơi.

---

## Toàn bộ luồng

```mermaid
sequenceDiagram
    actor C as Khách hàng
    participant T as Ứng dụng của bạn (TPP)
    participant A as Bank Auth Server
    participant B as Bank Open API
    C->>T: Liên kết tài khoản ngân hàng
    T->>C: Chuyển hướng tới /authorize (state, code_challenge)
    C->>A: Đăng nhập và đồng ý chia sẻ dữ liệu
    A->>T: Chuyển hướng về kèm code (180 giây, dùng một lần)
    T->>A: POST /token (code, code_verifier)
    A-->>T: access_token, refresh_token
    T->>B: GET /v1/accounts
    B-->>T: Danh sách tài khoản + JWS-Signature
    Note over T,A: Khi access token hết hạn
    T->>A: POST /token (refresh_token)
    A-->>T: access_token mới
```

Mật khẩu ngân hàng của khách hàng không bao giờ đi qua ứng dụng của bạn. Họ đăng nhập trên trang của ngân hàng, bạn chỉ nhận một mã có thời hạn ngắn.

---

## Bước 1: Cấu hình

```js
// config.mjs
import { createPrivateKey, createPublicKey } from "node:crypto";
import { readFileSync } from "node:fs";

export const cfg = {
  authBase: "https://auth.bank.example",
  apiBase: "https://openapi.bank.example/api/v1",
  clientId: process.env.BANK_CLIENT_ID,
  clientSecret: process.env.BANK_CLIENT_SECRET,
  redirectUri: "https://app.example.vn/bank/callback",
  providerId: process.env.BANK_PROVIDER_ID, // mã ngân hàng do NHNN cấp
  tppId: process.env.TPP_TAX_CODE, // mã số thuế
  signer: {
    alg: "ES256",
    kid: "tpp-2027-01",
    privateKey: createPrivateKey(readFileSync("/run/secrets/tpp-sign.pem")),
  },
  bankKeys: new Map([
    ["bank-1", {
      alg: "PS256",
      publicKey: createPublicKey(readFileSync("./keys/bank-1.pub.pem")),
    }],
  ]),
};
```

Tạo cặp khóa ký cho sandbox:

```bash
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out tpp-sign.pem
openssl pkey -in tpp-sign.pem -pubout -out tpp-sign.pub.pem
```

Bạn chỉ gửi cho ngân hàng tệp `.pub.pem`. Thông tư yêu cầu khóa tối thiểu 256 bit với ECDSA và 2048 bit với RSA. Khi chạy thật, nên giữ private key trong HSM hoặc dịch vụ quản lý khóa trên cloud (đây là khuyến nghị của tôi, không phải quy định của Thông tư).

---

## Bước 2: Xin đồng ý với PKCE

```js
// oauth.mjs
import { createHash, randomBytes } from "node:crypto";

export function startConsent(cfg, session) {
  const verifier = randomBytes(32).toString("base64url");
  const state = randomBytes(16).toString("base64url");
  session.oauth = { verifier, state }; // server-side session, not a URL or cookie value

  const url = new URL(cfg.authBase + "/authorize");
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: cfg.clientId,
    scope: "AIS",
    redirect_uri: cfg.redirectUri,
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });
  return url.href; // redirect the customer here
}

export async function finishConsent(cfg, session, query) {
  const saved = session.oauth;
  delete session.oauth; // one attempt only
  if (!saved || query.get("state") !== saved.state) throw new Error("state mismatch");
  if (query.get("error")) throw new Error(query.get("error").toLowerCase());
  return tokenRequest(cfg, "/token", {
    grant_type: "authorization_code",
    code: query.get("code"),
    redirect_uri: cfg.redirectUri, // must equal the one sent to /authorize
    code_verifier: saved.verifier,
  });
}

export const refresh = (cfg, refresh_token) =>
  tokenRequest(cfg, "/token", { grant_type: "refresh_token", refresh_token });

export const revoke = (cfg, token) =>
  tokenRequest(cfg, "/revoke", { token, token_type_hint: "refresh_token" });

export const clientToken = (cfg, scope) =>
  tokenRequest(cfg, "/token", { grant_type: "client_credentials", scope });

async function tokenRequest(cfg, path, form) {
  const basic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64");
  const res = await fetch(cfg.authBase + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basic}`,
    },
    body: new URLSearchParams(form),
    signal: AbortSignal.timeout(10_000),
  });
  const text = await res.text(); // /revoke answers 200 with an empty body
  if (!res.ok) throw new Error(`${path} ${res.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}
```

Có bốn chi tiết quan trọng:

- **`state` là bắt buộc.** Nó ngăn kẻ tấn công gắn tài khoản ngân hàng của họ vào phiên của khách hàng bạn. So sánh `state` trước mọi việc khác và chỉ dùng một lần.
- **`code_verifier` ở lại máy chủ.** Chỉ mã băm SHA-256 của nó đi qua trình duyệt, nên lấy cắp được code cũng không dùng được.
- **Bạn có 180 giây** để đổi code lấy token. Hãy đổi ngay trong request callback, đừng đẩy vào queue.
- **Chuyển mã lỗi về chữ thường.** Thông tư ghi `ACCESS_DENIED`, RFC dùng `access_denied`. Chuẩn hóa thì chấp nhận được cả hai.

---

## Bước 3: Làm mới token đúng cách

Access token sống tối đa một giờ. Refresh token sống theo thời hạn đồng ý của khách hàng, tức 180 ngày trừ khi có thỏa thuận khác.

Response khi làm mới *có thể* chứa refresh token mới. Nếu bỏ qua nó, lần làm mới sau có thể thất bại. Nếu hai request cùng làm mới một lúc, một trong hai có thể đang dùng token vừa bị thay. Vì vậy mỗi người dùng chỉ được có một lượt làm mới tại một thời điểm, và luôn lưu lại những gì ngân hàng trả về.

```js
// tokens.mjs
import { refresh } from "./oauth.mjs";

const inFlight = new Map(); // use a database or Redis lock with several servers

export async function accessTokenFor(cfg, store, userId) {
  const t = await store.get(userId);
  if (!t) throw new Error("CONSENT_REQUIRED");
  if (Date.now() < t.expiresAt - 60_000) return t.access; // 1 minute of margin

  if (!inFlight.has(userId)) {
    const job = refresh(cfg, t.refresh)
      .then(async (r) => {
        await store.set(userId, {
          access: r.access_token,
          refresh: r.refresh_token ?? t.refresh, // a new one is optional
          expiresAt: Date.now() + r.expires_in * 1000,
        });
        return r.access_token;
      })
      .finally(() => inFlight.delete(userId));
    inFlight.set(userId, job);
  }
  return inFlight.get(userId);
}
```

Hãy mã hóa cả hai token khi lưu và không để chúng xuất hiện trong log. Nhớ lại quy định ở Phần 1: nhóm API này dành cho truy vấn khách hàng chủ động thực hiện trên ứng dụng của bạn. Vì vậy, hãy làm mới khi khách hàng mở màn hình, đừng làm bằng job chạy đêm.

Khi khách hàng rút lại sự đồng ý trên ứng dụng, gọi `revoke()` với refresh token rồi xóa bản lưu của bạn. Vẫn xóa kể cả khi lệnh gọi sang ngân hàng thất bại, và thử thu hồi lại trong một luồng riêng.

---

## Bước 4: Ký bằng detached JWS

Đây là chỗ ngốn nhiều thời gian tích hợp nhất. JWS thông thường có ba phần: `header.payload.signature`. Bản *detached* để trống phần giữa, vì payload đã nằm trong HTTP body:

```text
eyJhbGciOiJFUzI1NiIsImtpZCI6InRwcC0xIn0..IG2W0RqcEIxTOGCC-OOJG5jHt8aqnNTZZ4Vr…
└──────────── header ─────────────────┘ ↑└───────────── chữ ký ────────────────…
                                        payload để trống
```

Chữ ký vẫn được tính trên toàn bộ `base64url(header).base64url(body)`. Bên nhận ghép body vào lại vị trí giữa rồi kiểm tra.

```js
// jws.mjs
import { sign, verify, constants } from "node:crypto";

const b64u = (x) => Buffer.from(x).toString("base64url");

// Key sizes: RSA >= 2048 bits, ECDSA >= 256 bits (Appendix 02)
const ALGS = {
  PS256: { padding: constants.RSA_PKCS1_PSS_PADDING, saltLength: 32 },
  ES256: { dsaEncoding: "ieee-p1363" }, // JWS wants raw r||s, not DER
};

export function signDetached(rawBody, { alg, kid, privateKey }) {
  const header = b64u(JSON.stringify({ alg, kid }));
  const input = Buffer.from(`${header}.${b64u(rawBody)}`);
  const sig = sign("sha256", input, { key: privateKey, ...ALGS[alg] });
  return `${header}..${sig.toString("base64url")}`; // empty middle part
}

export function verifyDetached(rawBody, jws, trustedKeys) {
  const parts = String(jws ?? "").split(".");
  if (parts.length !== 3 || parts[1] !== "") return false;
  const [header, , sig] = parts;
  let h;
  try {
    h = JSON.parse(Buffer.from(header, "base64url"));
  } catch {
    return false;
  }
  const known = trustedKeys.get(h?.kid); // kid -> { alg, publicKey }
  // The algorithm comes from OUR key store, never from the message
  if (!known || h.alg !== known.alg || h.crit) return false;
  const input = Buffer.from(`${header}.${b64u(rawBody)}`);
  return verify(
    "sha256",
    input,
    { key: known.publicKey, ...ALGS[known.alg] },
    Buffer.from(sig, "base64url"),
  );
}
```

Những lỗi hay dẫn đến `401 JWS_SIGNATURE_UNVERIFIED`:

| Lỗi | Cách sửa |
| --- | --- |
| Ký một chuỗi nhưng gửi chuỗi khác | Chỉ gọi `JSON.stringify` một lần. Ký chuỗi nào thì gửi đúng chuỗi đó. |
| Parse response rồi serialize lại để kiểm tra | Kiểm tra trên byte gốc trước, parse sau. Thừa một dấu cách cũng sai. |
| Chữ ký ECDSA ở định dạng DER | JWS cần `r‖s` thô. Node: `dsaEncoding: "ieee-p1363"`. |
| Gateway hoặc proxy viết lại JSON | Tắt biến đổi body trên route đó. |
| Ngân hàng dùng tùy chọn không mã hóa của RFC 7797 (`b64: false`) | Thông tư chỉ dẫn RFC 7515 nên cần hỏi lại. Dữ liệu đầu vào để ký sẽ khác. |

Còn hai cái bẫy về bảo mật. Đừng bao giờ chọn thuật toán theo `alg` trong chính thông điệp, vì bên gửi kiểm soát giá trị đó. Hãy lấy thuật toán từ khóa bạn đã lưu cho `kid` tương ứng. Cũng cần biết chữ ký *không* bao phủ những gì: đường dẫn, `Request-ID` và `Request-DateTime` đều nằm ngoài. TLS bảo vệ chúng trên đường truyền, nhưng một cặp body và chữ ký bị lộ vẫn có thể bị gửi lại. Khi ở vai bên nhận, tôi khuyên nên từ chối thời gian quá cũ và `Request-ID` bị lặp.

Khi chạy thật, dùng thư viện được bảo trì tốt hơn là tự viết mã hóa: `jose` cho Node.js, hoặc Nimbus JOSE+JWT cho Java, vốn hỗ trợ sẵn detached payload.

---

## Bước 5: Một hàm cho mọi lần gọi

```js
// client.mjs
import { randomUUID } from "node:crypto";
import { signDetached, verifyDetached } from "./jws.mjs";

// yyyy-MM-ddTHH:mm:ssZ: no milliseconds
export const now = () => new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

export async function callBank(cfg, { method, path, token, body }) {
  const raw = body === undefined ? undefined : JSON.stringify(body);
  const requestId = randomUUID();
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "Request-DateTime": now(),
    "Request-ID": requestId,
    "Provider-ID": cfg.providerId, // bank code issued by the SBV
    "TPP-ID": cfg.tppId, // your tax code
  };
  if (raw !== undefined) headers["JWS-Signature"] = signDetached(raw, cfg.signer);

  const res = await fetch(cfg.apiBase + path, {
    method,
    headers,
    body: raw, // the exact string that was signed
    signal: AbortSignal.timeout(10_000),
  });

  const rawRes = Buffer.from(await res.arrayBuffer()); // bytes first, JSON later
  if (!res.ok) {
    let e = {};
    try { e = JSON.parse(rawRes); } catch { /* not JSON, e.g. a proxy page */ }
    throw Object.assign(new Error(`${res.status} ${e.code ?? "UNKNOWN"}`), {
      status: res.status, code: e.code, requestId,
    });
  }
  if (!verifyDetached(rawRes, res.headers.get("jws-signature"), cfg.bankKeys))
    throw new Error(`Bad response signature, Request-ID ${requestId}`);
  if (res.headers.get("request-id") !== requestId)
    throw new Error(`Request-ID mismatch, sent ${requestId}`);
  return JSON.parse(rawRes);
}
```

`toISOString()` trả về cả mili giây, còn định dạng của Thông tư thì không có, nên `now()` cắt phần đó đi.

Đối tượng lỗi có kèm `requestId`. Hãy ghi log giá trị này ở mọi lần gọi. Khi liên hệ bộ phận hỗ trợ của ngân hàng, đây là mã để họ tìm ra request của bạn.

---

## Bước 6: Đọc tài khoản

```js
import { cfg } from "./config.mjs";
import { callBank } from "./client.mjs";
import { accessTokenFor } from "./tokens.mjs";

const token = await accessTokenFor(cfg, store, user.id);

const { accounts } = await callBank(cfg, {
  method: "GET", path: "/accounts", token,
});

const { accountId } = accounts[0].identification;

const detail = await callBank(cfg, {
  method: "POST", path: "/accounts/information", token,
  body: { accountId },
});

const history = await callBank(cfg, {
  method: "POST", path: "/accounts/transactions", token,
  body: {
    accountId,
    fromDate: "2026-12-31T17:00:00Z", // 00:00 ngày 01/01 giờ Việt Nam
    toDate: "2027-01-31T16:59:59Z",
    page: 1,
    size: 50,
  },
});
```

- **Múi giờ.** Thời gian tính theo UTC, Việt Nam là UTC+7. "Tháng 1" của khách hàng bắt đầu lúc 17:00 ngày 31/12.
- **Luôn gửi `size`.** Nếu không, theo đặc tả API sẽ trả về *toàn bộ* bản ghi thỏa mãn.
- **Truy vấn được bao xa về trước** tùy quy định của từng ngân hàng.
- **Lọc trùng** giao dịch bằng `references.instructionIdentification`, đừng so số tiền và thời gian.
- **Ghi có hay ghi nợ** nằm ở `creditDebitIndicator` (`CRDT` hoặc `DBIT`), còn `reversalIndicator` đánh dấu giao dịch bị đảo hoặc hủy.

---

## Gặp lỗi nào thì làm gì

| Response | Xử lý |
| --- | --- |
| `401 EXPIRED_TOKEN` | Làm mới một lần, thử lại một lần. Vẫn lỗi thì xin đồng ý lại. |
| `401 JWS_SIGNATURE_UNVERIFIED` | Không thử lại. Sửa khóa hoặc phần byte được ký. |
| `403 FORBIDDEN` | Token hợp lệ nhưng không đủ quyền. Kiểm tra hợp đồng. |
| `400 *_REQUIRED`, `*_INVALID` | Lỗi phía bạn. Ghi log và cảnh báo. |
| `500`, `502`, `504` | Đây là lệnh chỉ đọc, nên thử lại với thời gian chờ tăng dần. |

Dòng cuối **chỉ** an toàn với lệnh đọc. Với thanh toán, thử lại sau khi timeout có thể là khởi đầu của một lần trừ tiền hai lần.

---

## Kiểm thử trước khi chạy thật

- [ ] Sửa một byte trong body thì kiểm tra chữ ký thất bại.
- [ ] Thiếu `JWS-Signature` thì bị từ chối.
- [ ] Callback sai `state` thì bị từ chối.
- [ ] Mở lại cùng một URL callback thì lần hai thất bại.
- [ ] Hai request đồng thời chỉ tạo ra một lượt làm mới.
- [ ] Rút lại đồng ý thì token bị thu hồi ở ngân hàng và bị xóa ở phía bạn.
- [ ] Không có token, secret hay số tài khoản nào trong log.

Phần 3 nói về tiền: hai luồng thanh toán Redirect và Decoupled, cách xử lý khi ngân hàng không trả lời, và kiến trúc ở phía ngân hàng.

---

## Tài liệu tham khảo

- [Thông tư 64/2024/TT-NHNN, bản Công báo (PDF)](https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2024/12/44057/54671-1-2025301-30264-2024-tt-nhnn.pdf)
- [RFC 7515, Phụ lục F: Detached Content](https://www.rfc-editor.org/rfc/rfc7515#appendix-F)
- [RFC 7518: JSON Web Algorithms](https://www.rfc-editor.org/rfc/rfc7518)
- [RFC 7636: PKCE](https://www.rfc-editor.org/rfc/rfc7636)
- [RFC 7009: Token Revocation](https://www.rfc-editor.org/rfc/rfc7009)
- [RFC 7797: Unencoded Payload Option](https://www.rfc-editor.org/rfc/rfc7797)
