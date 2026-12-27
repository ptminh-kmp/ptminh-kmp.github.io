---
title: "Circular 64 Open API: OAuth, PKCE and Detached JWS in Code"
description: "Build the account information flow of Vietnam's Circular 64 in Node.js: customer consent, token refresh, detached JWS signing and safe API calls."
published: 2027-01-11T01:00:00.000Z
pubDate: 2027-01-11T01:00:00.000Z
slug: circular-64-open-api-part-2-oauth-jws
tags:
  - Open API
  - Open Banking
  - Circular 64
  - OAuth 2.0
  - JWS
  - Node.js
category: Integration
lang: en
series:
  name: "Open API under Circular 64"
  order: 2
  total: 3
---

[Part 1](/en/posts/circular-64-open-api-part-1-requirements/) mapped out what Circular 64 requires. Now we write the third party's side: send the customer to the bank, get tokens, sign requests, and read the customer's accounts.

The code is plain Node.js 22 with no dependencies, so you can see every step. It was tested against a small mock bank, and the signatures were checked with the independent `jose` library. It has not been run against a real bank, so expect small adjustments for each one.

---

## The whole flow

```mermaid
sequenceDiagram
    actor C as Customer
    participant T as Your app (TPP)
    participant A as Bank Auth Server
    participant B as Bank Open API
    C->>T: Link my bank account
    T->>C: Redirect to /authorize (state, code_challenge)
    C->>A: Log in and agree to share data
    A->>T: Redirect back with code (180 s, single use)
    T->>A: POST /token (code, code_verifier)
    A-->>T: access_token, refresh_token
    T->>B: GET /v1/accounts
    B-->>T: Accounts + JWS-Signature
    Note over T,A: When the access token expires
    T->>A: POST /token (refresh_token)
    A-->>T: New access_token
```

The customer's bank password never touches your app. They log in on the bank's own page, and you only receive a short-lived code.

---

## Step 1: Configuration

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
  providerId: process.env.BANK_PROVIDER_ID, // bank code issued by the SBV
  tppId: process.env.TPP_TAX_CODE,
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

Create a signing key pair for the sandbox:

```bash
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out tpp-sign.pem
openssl pkey -in tpp-sign.pem -pubout -out tpp-sign.pub.pem
```

You send the bank only the `.pub.pem` file. The Circular requires at least 256 bits for ECDSA and 2048 bits for RSA. In production, keep the private key in an HSM or a cloud key service if you can (my recommendation, not a rule in the Circular).

---

## Step 2: Consent with PKCE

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

Four details matter here:

- **`state` is mandatory.** It stops an attacker from attaching their own bank account to your customer's session. Compare it before anything else, and use it once.
- **`code_verifier` stays on your server.** Only its SHA-256 hash travels through the browser, so a stolen code is useless on its own.
- **You have 180 seconds** to exchange the code. Do it inside the callback request. Don't put it in a queue.
- **Lower-case the error codes.** The Circular prints `ACCESS_DENIED`, the RFC uses `access_denied`. Normalising accepts both.

---

## Step 3: Refresh without tripping over yourself

An access token lasts one hour at most. The refresh token lasts as long as the customer's consent, which is 180 days unless they agreed otherwise.

The response to a refresh *may* contain a new refresh token. If you ignore it, the next refresh can fail. If two requests refresh at the same time, one of them may use a token that was just replaced. So: one refresh per user at a time, and always save what comes back.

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

Encrypt both tokens at rest and keep them out of logs. And remember the rule from Part 1: these APIs are for queries the customer actively makes in your app, so refresh when the customer opens the screen, not from a nightly job.

When the customer withdraws consent in your app, call `revoke()` with the refresh token, then delete your copy. Delete it even if the bank's call fails, and retry the revocation separately.

---

## Step 4: Sign with detached JWS

This is where most integration time goes. A normal JWS has three parts: `header.payload.signature`. A *detached* one leaves the middle empty, because the payload is already in the HTTP body:

```text
eyJhbGciOiJFUzI1NiIsImtpZCI6InRwcC0xIn0..IG2W0RqcEIxTOGCC-OOJG5jHt8aqnNTZZ4Vr…
└──────────── header ─────────────────┘ ↑└───────────── signature ─────────────…
                                        empty payload
```

The signature is still calculated over the full `base64url(header).base64url(body)`. The receiver puts the body back in the middle and verifies.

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

The mistakes that produce `401 JWS_SIGNATURE_UNVERIFIED`:

| Mistake | Fix |
| --- | --- |
| Signing one string and sending another | Call `JSON.stringify` once. Sign that string and send that same string. |
| Parsing the response, then re-serialising it to verify | Verify the raw bytes first, parse second. Even one extra space breaks it. |
| ECDSA signature in DER format | JWS needs raw `r‖s`. Node: `dsaEncoding: "ieee-p1363"`. |
| A gateway or proxy rewrites the JSON | Turn off body transformation on that route. |
| The bank uses the unencoded option from RFC 7797 (`b64: false`) | The Circular cites only RFC 7515, so ask. The signing input is different. |

There are also two security traps. Never pick the algorithm from the message's own `alg` header, because the sender controls it. Take it from the key you stored for that `kid`. And note what the signature does *not* cover: the path, `Request-ID` and `Request-DateTime` are all outside it. TLS protects them on the way, but a captured body and signature could be replayed. When you are the receiver, I suggest rejecting old timestamps and repeated `Request-ID`s.

In production, a maintained library is a better choice than hand-written crypto: `jose` for Node.js, or Nimbus JOSE+JWT for Java, which supports detached payloads directly.

---

## Step 5: One function for every call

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

`toISOString()` returns milliseconds and the Circular's format has none, so `now()` strips them.

The error object carries `requestId`. Log it on every call. When you write to the bank's support team, that ID is how they will find your request.

---

## Step 6: Read the accounts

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
    fromDate: "2026-12-31T17:00:00Z", // 1 January, 00:00 in Vietnam
    toDate: "2027-01-31T16:59:59Z",
    page: 1,
    size: 50,
  },
});
```

- **Time zones.** Dates are in UTC and Vietnam is UTC+7. A customer's "January" starts at 17:00 on 31 December.
- **Always send `size`.** Without it, the specification says the API returns *every* matching record.
- **How far back you can go** is up to each bank.
- **Deduplicate** transactions with `references.instructionIdentification`, not by comparing amount and time.
- **Credit or debit** is in `creditDebitIndicator` (`CRDT` or `DBIT`), and `reversalIndicator` marks a transaction that was reversed or cancelled.

---

## What to do with each error

| Response | Action |
| --- | --- |
| `401 EXPIRED_TOKEN` | Refresh once, retry once. If it fails again, ask for consent again. |
| `401 JWS_SIGNATURE_UNVERIFIED` | Don't retry. Fix the key or the bytes you sign. |
| `403 FORBIDDEN` | The token is valid but the scope is not allowed. Check your contract. |
| `400 *_REQUIRED`, `*_INVALID` | A bug on your side. Log it and raise an alert. |
| `500`, `502`, `504` | These are read-only calls, so retry with a growing delay. |

That last line is safe **only** for reading. For payments, a retry after a timeout can be the start of a double charge.

---

## Test before you go live

- [ ] A changed byte in the body makes verification fail.
- [ ] A missing `JWS-Signature` is rejected.
- [ ] A callback with the wrong `state` is rejected.
- [ ] The same callback URL opened twice fails the second time.
- [ ] Two simultaneous requests trigger only one refresh.
- [ ] Withdrawing consent revokes the token at the bank and deletes it on your side.
- [ ] No token, secret or account number appears in the logs.

Part 3 moves on to money: the redirect and decoupled payment flows, what to do when the bank does not answer, and the architecture on the bank's side.

---

## References

- [Circular 64/2024/TT-NHNN, Official Gazette (PDF, Vietnamese)](https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2024/12/44057/54671-1-2025301-30264-2024-tt-nhnn.pdf)
- [RFC 7515, Appendix F: Detached Content](https://www.rfc-editor.org/rfc/rfc7515#appendix-F)
- [RFC 7518: JSON Web Algorithms](https://www.rfc-editor.org/rfc/rfc7518)
- [RFC 7636: PKCE](https://www.rfc-editor.org/rfc/rfc7636)
- [RFC 7009: Token Revocation](https://www.rfc-editor.org/rfc/rfc7009)
- [RFC 7797: Unencoded Payload Option](https://www.rfc-editor.org/rfc/rfc7797)
