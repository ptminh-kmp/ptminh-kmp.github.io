---
title: "Circular 64 Open API: Payments and Bank Architecture"
description: "Redirect and decoupled payment flows under Circular 64, safe handling of timeouts and duplicates, and what a bank builds behind its API gateway."
published: 2027-01-18T01:00:00.000Z
pubDate: 2027-01-18T01:00:00.000Z
slug: circular-64-open-api-part-3-payments-architecture
tags:
  - Open API
  - Open Banking
  - Circular 64
  - Payment
  - API Gateway
  - Node.js
category: Integration
lang: en
series:
  name: "Open API under Circular 64"
  order: 3
  total: 3
---

[Part 1](/en/posts/circular-64-open-api-part-1-requirements/) covered the rules and [Part 2](/en/posts/circular-64-open-api-part-2-oauth-jws/) built the consent flow and the signer. This last part is about moving money, first from the third party's side and then from the bank's.

A reminder before you start: under Article 5.3, a bank may open the payment APIs only to other banks and payment intermediary service providers.

---

## Two ways for the customer to confirm

Every payment has the same skeleton: **initiate → customer confirms → submit**. Initiating does not move money, and neither does the customer's confirmation. Only `/v1/payments/submit` does.

The two flows differ in where the customer confirms:

| | Redirect | Decoupled |
| --- | --- | --- |
| Customer confirms | On the bank's page, after a redirect | In the bank's own app |
| Proof you receive | A code, exchanged for a `PIS` token | A `consentId` |
| Proof is valid for | 300 seconds at most, single use | 300 seconds |
| `submit` is called with | That `PIS` token | A `client_credentials` token + `consentId` |
| Good for | Mobile web, app to app | Desktop, where the phone is a second device |

```mermaid
sequenceDiagram
    actor C as Customer
    participant T as TPP
    participant B as Bank
    C->>T: Pay
    T->>B: POST /v1/payments (client_credentials token)
    B-->>T: paymentId, consentStatus = AWAITTING_AUTH
    alt Redirect
        T->>C: Redirect to /authorize (request JWT with paymentId)
        C->>B: Log in, check the details, confirm
        B->>T: Redirect back with code
        T->>B: POST /token
        B-->>T: PIS access_token (300 s, single use)
        T->>B: POST /v1/payments/submit
    else Decoupled
        C->>B: Open the bank app and confirm
        B->>T: POST /v1/update-consent (consentId, 300 s)
        T-->>B: Success
        T->>B: POST /v1/payments/submit (consentId)
    end
    B-->>T: ISO 20022 status
    opt No answer
        T->>B: POST /v1/payments/status
        B-->>T: ISO 20022 status
    end
    T->>C: Show the result
```

---

## The redirect flow: what changes from Part 2

The `/authorize` call looks like the one for account data, with three differences:

- `scope` is `PIS`.
- `response_type` defaults to `code id_token`, the OpenID Connect hybrid flow.
- A new `request` parameter carries a signed JWT containing the `paymentId`. This ties the login page to one specific payment.

There is a trap in `code id_token`. In OpenID Connect, a hybrid response is returned by default in the URL **fragment** (`#code=…`), and browsers never send the fragment to your server. A callback written for Part 2 would see an empty query string. Ask the bank whether it returns the values in the query or the fragment before you write the handler.

The resulting token works once. If `submit` times out, that token is spent, so you can't just send the request again. You ask for the status instead, using a `client_credentials` token.

---

## The decoupled flow, in code

This module reuses `client.mjs`, `oauth.mjs` and `jws.mjs` from Part 2. The `db` here is a `Map` to keep the example short. In production it is a table, and each state change is a conditional `UPDATE … WHERE state = …`.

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

This code was tested against a mock bank with a duplicated callback, a tampered callback, a repeated `submit`, and a connection dropped in the middle of `submit`. In each case the bank received the submit request exactly once.

---

## Five rules behind that code

**1. Save your own ID before calling.** `instructionIdentification` is generated and stored first. If your process dies halfway, you still know a payment was attempted.

**2. A timeout is not a failure.** When `submit` gets no answer, the payment may have succeeded. The state becomes `UNKNOWN`, not `FAILED`, and you call `/v1/payments/status`. This is exactly the purpose the Circular gives that endpoint.

**3. Never submit twice.** The specification does not say what a second `submit` does. Until the bank confirms in writing that it is idempotent, assume it can charge twice.

**4. Expect the callback twice, late, or never.** Repeats must change nothing. If it doesn't arrive, poll `/v1/get-consent`. I would start after about 10 seconds, slow down gradually, and stop after your own payment time limit.

**5. Answer first, submit later.** The callback handler queues the work and replies at once. But the `consentId` lives only 300 seconds, so give that queue its own workers and an alert on delay.

### The states

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> AWAITING_CUSTOMER: paymentId received
    AWAITING_CUSTOMER --> AUTHORISED: consentId received
    AWAITING_CUSTOMER --> REJECTED
    AWAITING_CUSTOMER --> CANCEL
    AUTHORISED --> CONSENT_EXPIRED: 300 s passed
    AUTHORISED --> SUBMITTED
    SUBMITTED --> SETTLED
    SUBMITTED --> FAILED
    SUBMITTED --> PROCESSING
    SUBMITTED --> UNKNOWN: timeout or 5xx
    UNKNOWN --> SETTLED: status check
    UNKNOWN --> FAILED: status check
    UNKNOWN --> PROCESSING: status check
    PROCESSING --> SETTLED
    PROCESSING --> FAILED
```

Run `reconcile` on a schedule for everything in `SUBMITTED`, `UNKNOWN` and `PROCESSING`. Payments still open after an agreed time go to a person, together with the `Request-ID`. A daily comparison with the bank's statement is the final safety net.

The customer should see "We're checking your payment" for these states, never "Failed, please try again".

---

## E-wallet top-up in brief

`/v1/cash-in` follows the same pattern, with an `ewalletToken` created when the customer linked their wallet. The response tells you which path to take through `authenType`:

- `OTP`: the bank texts the customer a code, they type it into *your* app, and you send it to `/v1/verify-otp-cash-in`. You get a `consentId`.
- `DECOUPLED`: same as above.
- `NONE`: no extra confirmation, go straight to `/v1/submit-cash-in`.

Never log or store the OTP. `/v1/cash-out` is a single call without a confirmation step. Its response doesn't include a `paymentId`, and the catalogue has no status endpoint for withdrawals. Agree with the bank on how to resolve a timeout there, because the specification doesn't say.

---

## The bank's side

Now for the other half. Most core banking systems were not designed to face the internet, sign JSON or track consent. That work belongs in a layer between the core and the outside world.

```mermaid
flowchart LR
    T["TPP"] -->|"mTLS + JWS"| G["API Gateway"]
    subgraph Bank["Bank"]
        G --> A["Auth Server: OAuth, PKCE"]
        G --> S["Open API service"]
        A --> CS["Consent service"]
        S --> CS
        S --> P["Payment state store"]
        S --> I["Integration layer / ESB"]
        I --> K["Core banking"]
        G --> L["Audit log"]
        S --> L
        CB["Callback sender"] --> L
        P --> CB
    end
    CB -->|"update-consent"| T
```

The diagram is my suggestion. The Circular sets duties, not an architecture. This is how the two connect:

| Circular 64 | Component |
| --- | --- |
| Limit automated queries (Art. 11.9) | Gateway + consent service |
| Detect and block abnormal access (Art. 11.12a) | Gateway, monitoring |
| Log everything, 3 months + 1-year backup (Art. 11.12b) | Audit log |
| Customer can view and withdraw consent (Art. 11.5) | Consent service + the bank's app |
| Data queries for 180 days at most (Art. 11.6) | Consent service, refresh token lifetime |
| Update or revoke a third party's access (Art. 11.11) | Auth server, gateway |
| Test environment (Art. 9) | A separate copy of the stack with synthetic data |

### Gateway

Checks in order, cheapest first: TLS and client certificate, token, scope, required headers, rate limit, then signature. Return the Circular's own error codes (`REQUEST_ID_REQUIRED`, `JWS_SIGNATURE_UNVERIFIED`…) instead of the gateway product's default pages.

Two settings cause trouble. Any policy that reformats the JSON breaks the signature. And if the gateway signs responses, signing must be the *last* step, after all other changes to the body.

### Rate limiting

Limit on two levels: per third party, to protect the system, and **per customer consent**, to honour Article 11.9. A limit per third party alone lets one app poll a single customer all day.

The Circular doesn't give a number, and its error table has no entry for this case. I suggest HTTP 429 with a `Retry-After` header and the Circular's `{ "code", "description" }` body, stated clearly in your documentation.

### Consent service

Store consent as its own record, not as a side effect of a token: customer, third party, scope, time given, time expired, time withdrawn, and the exact text the customer saw. Every data call checks it.

Withdrawal must work from both sides. When the customer withdraws in the bank's app, revoke the refresh token and any live access tokens. If access tokens are self-contained JWTs, they stay valid until they expire, up to an hour. Checking consent on every call closes that gap.

### Protecting the core

- Cache rates (`INF`). They are the same for everyone and don't need the core.
- Set a timeout at each layer, shorter on the inside, so the gateway can return a clean `504 GATEWAY_TIMEOUT` instead of leaving the third party hanging.
- Add a circuit breaker, so Open API traffic cannot slow down branches and the bank's own app.
- Put a unique constraint on (`TPP-ID`, `instructionIdentification`), and let each `paymentId` be submitted once. A repeated request returns the first result.

If your bank already runs an ESB, it fits here as the integration layer. [Its history and role are covered in this post](/en/posts/enterprise-service-bus-history-birth-and-evolution/).

### Audit log

The Circular says *all* usage by third parties must be logged. This is a starting point in PostgreSQL:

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

Storing a hash instead of the body lets you prove what was sent without building a second copy of customers' financial data. Write to it asynchronously, but through a durable queue: a lost entry is a gap in your evidence.

---

## Before going live

**Third party**

- [ ] `submit` can't run twice for one payment, even with two workers.
- [ ] Unplugging the network during `submit` ends in `UNKNOWN`, then resolves through `status`.
- [ ] A duplicated callback changes nothing. An unsigned one is rejected.
- [ ] Reconciliation runs, and someone receives its alerts.

**Bank**

- [ ] The sandbox and API catalogue are announced on the official website.
- [ ] A withdrawn consent blocks the very next data call.
- [ ] Rate limits work per consent, not only per third party.
- [ ] Any single request can be traced from `Request-ID` to the core transaction.
- [ ] Restoring logs from the one-year backup has been tried, not just configured.
- [ ] The level 3 security file and the ISO 27001 or TCVN 11930 evidence are ready.

---

## Wrapping up

The Circular gives Vietnam a shared starting point: the same endpoints, headers and signature approach at every bank. What it leaves open, such as duplicates, rate limits, pending states and key rotation, is where integrations succeed or fail. Settle those points early and in writing, and treat every timeout in a payment as a question, not an answer.

---

## References

- [Circular 64/2024/TT-NHNN, Official Gazette (PDF, Vietnamese)](https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2024/12/44057/54671-1-2025301-30264-2024-tt-nhnn.pdf)
- [OpenID Connect Core 1.0: Hybrid Flow](https://openid.net/specs/openid-connect-core-1_0.html#HybridFlowAuth)
- [ISO 20022 External Code Sets](https://www.iso20022.org/catalogue-messages/additional-content-messages/external-code-sets)
- [RFC 8705: OAuth 2.0 Mutual-TLS](https://www.rfc-editor.org/rfc/rfc8705)
- [RFC 6585: HTTP 429 Too Many Requests](https://www.rfc-editor.org/rfc/rfc6585)
