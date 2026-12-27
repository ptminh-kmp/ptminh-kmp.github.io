---
title: "Vietnam's Open API Circular 64: A Developer's Map"
description: "What Circular 64/2024/TT-NHNN asks developers to build: endpoints, headers, token lifetimes, security standards, deadlines, and gaps to settle early."
published: 2027-01-04T01:00:00.000Z
pubDate: 2027-01-04T01:00:00.000Z
slug: circular-64-open-api-part-1-requirements
tags:
  - Open API
  - Open Banking
  - Circular 64
  - Banking Integration
  - OAuth 2.0
category: Integration
lang: en
series:
  name: "Open API under Circular 64"
  order: 1
  total: 3
---

Circular 64/2024/TT-NHNN is the State Bank of Vietnam's rulebook for bank Open APIs. Most write-ups stop at the policy. The useful part for developers is in the two appendices: they name the endpoints, the mandatory headers, the token lifetimes and the error codes.

This three-part series turns that text into something you can build:

1. **This post:** what the Circular requires, and what it leaves open.
2. **Part 2:** customer consent, OAuth 2.0 with PKCE, and signing requests with detached JWS, with working code.
3. **Part 3:** payment initiation, failure handling, and what the bank has to build behind the gateway.

> This is an engineering reading of the text published in the Official Gazette, not legal advice. Where I add my own recommendation, I say so. Check the original, and any later amendment, before you commit to a design.

---

## Does it apply to you?

The Circular covers commercial banks, cooperative banks and foreign bank branches, plus the organisations involved in delivering services through their Open APIs (Article 2). Three definitions decide whether your integration is in scope:

- **Open API** is the set of APIs a bank provides so a third party can connect directly and process data to serve customers.
- **Customer** means an *individual* using the bank's services. A company is not a "customer" here.
- **Third party** (TPP) is an organisation, or another bank, that has a contract with the bank. No contract, no access.

Two kinds of connection are explicitly out of scope (Article 1): a bank's API serving an organisation's own internal operations, and connections with electronic clearing system operators.

---

## The dates

| Date | What happens |
| --- | --- |
| 31 Dec 2024 | Circular issued |
| 1 Mar 2025 | Takes effect |
| Before 1 Jul 2025 | Banks already connected to third parties send the SBV their API inventory and a detailed plan |
| **Before 1 Mar 2027** | Those same banks must fully comply |

The March 2027 date is a transitional rule (Article 15). It is for banks that were *already* serving individual customers through third-party APIs when the Circular took effect. The text gives no such grace period to a connection launched after 1 March 2025.

---

## Two categories of API, two sets of rules

- **Basic Open APIs** are listed in Article 6. They must follow Appendix 01 (the endpoint specification) *and* Appendix 02 (the technical standards).
- **Other Open APIs** are anything else a bank decides to offer. They only have to follow Appendix 02.

So if you are building an API for, say, savings products, you design the endpoints yourself, but the security and data standards still apply.

The basic APIs come in four scopes:

| Scope | Purpose | Token used |
| --- | --- | --- |
| `INF` | Interest rates and exchange rates | `client_credentials` |
| `AIS` | Customer accounts and transactions | `authorization_code` + PKCE |
| `PIS` | Payment initiation | `client_credentials`, plus `authorization_code` in the redirect flow |
| `EWLTS` | E-wallet top-up and withdrawal | `client_credentials` |

`PIS` and `EWLTS` are restricted: a bank may only open them to other banks and to payment intermediary service providers (Article 5.3). An ordinary fintech app or online shop cannot call them directly.

---

## The endpoints

This is the full catalogue from Appendix 01.

**Consent and tokens**

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/authorize` | GET | Customer logs in at the bank and agrees |
| `/token` | POST | Get or refresh an access token |
| `/revoke` | POST | Withdraw it (RFC 7009) |

**INF and AIS**

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/v1/interestrate?currency=` | GET | Interest rates |
| `/v1/exchangerate?currency=` | GET | Exchange rates |
| `/v1/accounts` | GET | List accounts |
| `/v1/accounts/information` | POST | One account, with balance |
| `/v1/accounts/transactions` | POST | Transaction history, paged |

**PIS**

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/v1/payments` | POST | Initiate a payment |
| `/v1/payments/submit` | POST | Confirm and execute it |
| `/v1/payments/status` | POST | Ask for the result |
| `/v1/get-consent` | POST | Ask whether the customer has confirmed (decoupled) |
| `/v1/update-consent` | POST | **The bank calls you** with that answer (decoupled) |

**EWLTS**

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/v1/cash-in` | POST | Start a wallet top-up |
| `/v1/verify-otp-cash-in` | POST | Check the customer's OTP |
| `/v1/get-consent-cash-in` | POST | Ask whether the customer has confirmed |
| `/v1/update-consent-cash-in` | POST | **The bank calls you** |
| `/v1/submit-cash-in` | POST | Execute the top-up |
| `/v1/get-status-cash-in` | POST | Ask for the result |
| `/v1/cash-out` | POST | Withdraw from the wallet |

Reading an account is a `POST` because the account number goes in the body, which keeps it out of URLs and access logs.

---

## Headers every call needs

| Header | Required | Value |
| --- | --- | --- |
| `Content-Type` | Yes | `application/json` |
| `Authorization` | Yes | `Bearer {access_token}` (RFC 6750) |
| `Request-DateTime` | Yes | `yyyy-MM-ddTHH:mm:ssZ`, UTC |
| `Request-ID` | Yes | Unique per request, up to 60 characters, usually a UUID |
| `Provider-ID` | Yes | The bank's code issued by the SBV, up to 8 characters |
| `TPP-ID` | Yes | Your tax code, up to 15 characters |
| `JWS-Signature` | Yes, when there is a body | Detached JWS |
| `Client-ID` | No | Your `client_id` |
| `PSU-IP-Address`, `PSU-User-Agent`, `PSU-Device-OS` | No | The customer's device details |

The response echoes `Request-ID` and `Request-DateTime`, and carries its own `JWS-Signature`. That includes responses to `GET` requests, which you send unsigned.

Watch the names. It is `Request-ID`, not the more common `X-Request-ID`. The calls the bank makes to you use a shorter list, with no `TPP-ID`.

---

## Lifetimes to design around

| Item | Limit |
| --- | --- |
| Authorization code | 180 seconds, single use |
| Access token, `client_credentials` | 3,600 seconds at most |
| Access token, `AIS` | 3,600 seconds at most |
| Access token, `PIS` redirect flow | 300 seconds at most, **single use** |
| Refresh token | `AIS` only, for as long as the consent lasts |
| `consentId` | 300 seconds |
| Customer consent for data | 180 days at most, unless the customer and bank agree otherwise |

Read the value the bank returns in `expires_in` instead of hard-coding 3,600. The Circular sets a ceiling, and a bank may choose less.

---

## Mandatory and recommended standards

| Area | Mandatory | Recommended |
| --- | --- | --- |
| Style and format | REST, JSON | SOAP, XML for "other" APIs |
| Data | ISO 4217, RFC 3339 | ISO 20022, ISO 8583 or OFX for "other" APIs |
| Authorization | RFC 6749, RFC 6750, RFC 7636 (PKCE) | Combine with OpenID Connect where applicable |
| Transport | HTTPS, TLS 1.2 or later | mTLS |
| Signature | JWS (RFC 7515), RSA from 2048 bits, ECDSA from 256 bits | Specific algorithms: RSA PKCS #1 v2.1+, ECDSA |
| Encryption | – | AES, RSAES-OAEP, ECC, JWE |
| System security | ISO 27001:2022 or TCVN 11930:2017 | – |

The basic payment APIs also return transaction status as a four-letter ISO 20022 code.

On top of that, the bank's Open API system must meet at least **level 3** of the government's information system security classification (Article 11.4). The third party's system has to be assessed and classified too, as a contract term (Article 8.6).

---

## Duties that become features

Some obligations look legal but end up in your backlog.

**If you are the third party** (Article 12):

- An online screen where customers see what data they agreed to share, and can withdraw.
- Published terms and usage guidance.
- Documented processes for risk, support, complaints, disputes and business continuity.
- Prompt notice to the bank about incidents and wrong data.

**If you are the bank** (Articles 9 and 11):

- A test environment and API catalogue announced on the bank's official website before going live.
- The same view-and-withdraw tool for customers.
- A technical limit on *automated* queries of customer information.
- Monitoring that detects and blocks abnormal access.
- A log of all third-party use, kept at least 3 months, with backups for at least 1 year.

There is one more limit that is easy to miss. Appendix 01 says the `AIS` APIs apply **only to queries the customer actively makes in the third party's app**. A nightly job that refreshes every user's balance does not fit that sentence, even while the refresh token is valid.

Personal data rules apply as well. The Circular cites Decree 13/2023, which was replaced on 1 January 2026 when the Personal Data Protection Law (91/2025/QH15) and Decree 356/2025 took effect. Design your consent screens against the new rules.

---

## Ten questions to ask the bank

The specification calls its parameters a minimum, and it leaves gaps. Reading it closely, these are the points I would settle in writing before coding:

1. **Base path.** The general rule says `https://<domain>/api/v1/…`, while the tables show `/v1/…`, and `/authorize`, `/token` and `/revoke` have no version at all. What are the real URLs?
2. **Signing keys.** How are public keys exchanged and rotated? What goes in `kid`?
3. **Signature algorithm.** RSA or ECDSA, and which `alg` exactly?
4. **Error signatures.** Are error responses signed too?
5. **Rate limits.** The bank must limit automated queries, but the error table has no HTTP 429. What will you receive?
6. **Duplicates.** What happens when the same `instructionIdentification` is sent twice? No error code covers it.
7. **Pending consent.** `get-consent` defines `AUTHORISED`, `REJECTED` and `CANCEL`. What comes back while the customer is still deciding?
8. **OAuth error codes.** The Circular prints them in capitals (`INVALID_REQUEST`), while RFC 6749 uses lower case. It also omits `invalid_grant`, the standard answer to an expired code. Which will you see?
9. **Payment status.** Which ISO 20022 codes are used, and which are final?
10. **Literal spellings.** The text has `AWAITTING_AUTH` with a double T, and `expireIn` beside OAuth's `expires_in`. Does the bank follow them to the letter?

---

## A checklist for your first week

- [ ] Confirm which scopes your licence and contract allow.
- [ ] Get `client_id`, `client_secret`, `Provider-ID` and sandbox access.
- [ ] Generate a signing key pair and exchange public keys.
- [ ] Send the ten questions above.
- [ ] Synchronise server clocks. Several lifetimes are only 180 to 300 seconds.
- [ ] Decide where refresh tokens will be encrypted and stored.
- [ ] Add the "what I shared" and "withdraw" screens to the design now.

In Part 2 we write the code: the consent flow with PKCE, a detached JWS signer, and the first call to `/v1/accounts`.

---

## References

- [Circular 64/2024/TT-NHNN, Official Gazette (PDF, Vietnamese)](https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2024/12/44057/54671-1-2025301-30264-2024-tt-nhnn.pdf)
- [RFC 6749: OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749)
- [RFC 7636: PKCE](https://www.rfc-editor.org/rfc/rfc7636)
- [RFC 7515: JSON Web Signature](https://www.rfc-editor.org/rfc/rfc7515)
- [Personal Data Protection Law and guiding documents, LuatVietnam](https://luatvietnam.vn/legal-updates/the-latest-law-on-personal-data-protection-and-the-guiding-documents-892-106778-article.html)
