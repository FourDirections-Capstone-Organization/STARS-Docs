# Troubleshooting & Operational Runbook

This runbook documents common startup, authentication, and integration failure modes observed in STARS and their verified resolutions based on `backend/Program.cs` and `frontend/src/main.tsx`.

---

## 1. Startup Failures

### Missing PostgreSQL Connection String
* **Symptom:** Backend terminates on startup with:
  `CRITICAL: PostgreSQL connection string is missing. Please set 'ConnectionStrings__DefaultConnection' in Azure App Service Application Settings.`
* **Resolution:** `Program.cs` checks six configuration keys in priority order:
  1. `ConnectionStrings:DefaultConnection`
  2. `ConnectionStrings__DefaultConnection`
  3. `ConnectionStrings:DefaultConnection` (env)
  4. `POSTGRESQLCONNSTR_DefaultConnection`
  5. `CUSTOMCONNSTR_DefaultConnection`
  6. `DATABASE_URL`
  Ensure at least one is configured in `.env` (local) or Azure App Service **Environment variables** (production).

### JWT Secret Key Too Short
* **Symptom:** Startup throws `CRITICAL: JwtSettings:SecretKey is missing or shorter than 32 characters.`
* **Resolution:** Set both `JWT_KEY` and `JwtSettings__SecretKey` to a cryptographically random string of at least **32 characters** (`>= 256 bits`).

### Local PostgreSQL Port Conflict (`5432`)
* **Symptom:** `docker compose up -d` fails to bind port `5432` on the host.
* **Resolution:** `docker-compose.yml` maps PostgreSQL to host port `5433` (`5433:5432`) by default. Connect host tools (like DBeaver or `psql`) to `localhost:5433`; containerized services continue to reach the database at `db:5432`.

---

## 2. Health Probe & Database Diagnostics

Use the built-in diagnostic endpoints to isolate container health versus database connectivity:

```powershell
# 1. Verify Kestrel process is alive (zero DB impact)
Invoke-RestMethod http://localhost:5100/api/health/live

# 2. Verify PostgreSQL connectivity and FOMS schema readiness (cached 10s)
Invoke-RestMethod http://localhost:5100/api/health
```

* If `/api/health/live` returns `200 OK` (`"status": "healthy"`) while `/api/health` returns `database_unreachable` or `500`, inspect the PostgreSQL container (`docker compose logs db`) or Azure PostgreSQL Flexible Server firewall rules.

---

## 3. Authentication & Session Codes (`HTTP 401`)

| Error Code | Root Cause | Client Behavior (`frontend/src/main.tsx`) |
| :--- | :--- | :--- |
| `SESSION_TERMINATED` | Explicit logout, password change/reset, or admin account deactivation cleared the refresh token. | Clears `localStorage` and redirects to Speedex Central SSO (`reason=session_terminated`). |
| `SESSION_SUPERSEDED` | Another browser/device authenticated with the same account. | Invokes `notifySessionSuperseded(msg)` to present the concurrent-session warning modal. |
| `SESSION_TIMEOUT` | Backend inactivity window elapsed. | Clears `localStorage` and redirects to Speedex Central SSO (`reason=inactivity`). |
| `429 Too Many Requests` | Exceeded `AuthRateLimit` (`30 req/min` per IP) on login or email verification. | Wait for the sliding window to reset before retrying. |

---

## 4. CORS & Email Verification Issues

* **Blocked Frontend Origin:** `CorsPolicyHelper.cs` rejects origins outside the canonical whitelist (wildcards are disabled). In local development, verify `ASPNETCORE_ENVIRONMENT=Development` is set.
* **Verification Email Not Sent:** Check startup logs for `[STARTUP] SMTP Configured: True`. If `False`, verify `SmtpSettings__Host`, `SmtpSettings__Username`, and `SmtpSettings__Password` are populated with non-placeholder values.
* **File Upload Rejected (`400 Bad Request`):** `FileSignatureValidator.cs` inspects binary magic bytes rather than file extensions. Ensure uploaded files are valid PDF, PNG, JPEG, or Office Open XML documents.
