---
title: "Security & OWASP Controls"
description: "STARS technical documentation — Security & OWASP Controls"
---

STARS implements defense-in-depth controls aligned with the **OWASP Top 10**, **OWASP API Security Top 10 (2023)**, and **CWE** standards across all 31 API controllers and 12 backend modules.

---

## Implemented Security Controls

| Control Area | CWE / Standard | Implementation in Codebase |
| :--- | :--- | :--- |
| **Mass Assignment Prevention** | `CWE-269`, `CWE-915` | `UserService.cs` strips privileged properties (`Role`, `DepartmentId`, `AllowedSystems`) when non-managers update profiles. |
| **HTTP Security Headers & HSTS** | `CWE-693`, `CWE-1021` | `SecurityHeadersMiddleware.cs` sets `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`, `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin`, and production `Strict-Transport-Security`. |
| **Strict CORS Whitelist** | `CWE-942` | `CorsPolicyHelper.cs` enforces an explicit origin whitelist for approved local and Azure domains with credential isolation (no wildcard origins). |
| **Host Header Sanitization** | `CWE-601`, `CWE-644` | `EmailVerificationController.cs` validates `Origin` and `Referer` against the CORS whitelist before generating verification URLs. |
| **BOLA / IDOR Attachment Guards** | `CWE-639`, `API1` | `AttachmentService.cs` and `TaskCommentController.cs` verify task assignment, department membership, or manager role before streaming files. |
| **Magic-Byte File Validation** | `CWE-434` | `FileSignatureValidator.cs` verifies binary file signatures (PDF `%PDF-`, PNG, JPEG, Office Open XML) in both task and comment uploads to block disguised executables. |
| **Cryptographic Token Hashing** | `CWE-312`, `CWE-916` | `TokenHasher.cs` applies SHA-256 hashing to refresh tokens, password reset tokens, and email verification tokens before database storage. |
| **Session Termination & Revocation** | `CWE-613` | `SessionTimeoutMiddleware.cs` enforces inactivity timeouts (`401 SESSION_TERMINATED`); `AuthService.cs` and `UserService.DeactivateAsync` immediately revoke refresh tokens on password change, reset, or account deactivation. |
| **Anti-Enumeration & Log Redaction** | `CWE-204`, `CWE-532` | Auth and recovery endpoints return uniform responses; `UserService.cs` redacts temporary passwords in structured logs as `[REDACTED_TEMP_PASSWORD]`. |
| **Rate Limiting** | `CWE-770`, `API4` | `[EnableRateLimiting("AuthRateLimit")]` caps login and email verification endpoints at `30 req/min` per IP. |
| **Error Sanitization** | `CWE-209` | Global exception middleware suppresses stack traces and database errors in `Production`. |
| **Container & Secrets Hygiene** | `CWE-798`, `CWE-1188` | Secrets are bound exclusively via environment variables; the production multi-stage `Dockerfile` executes as unprivileged `appuser`. |

:::tip
All 21 evaluated security domains are verified by automated backend unit/integration tests and dependency audits (`npm audit` reports `0` vulnerabilities).
:::

