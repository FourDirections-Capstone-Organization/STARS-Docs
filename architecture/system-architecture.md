# System Architecture & Request Pipeline

STARS is structured as a decoupled three-tier web application separating the browser SPA (`frontend/`), the REST API and domain services (`backend/`), relational persistence (`PostgreSQL 16`), and external machine-to-machine (M2M) integrations.

---

## High-Level Topology

```text
┌────────────────────────────────────────────────────────┐
│                     STARS FRONTEND                     │
│     React 18 + TypeScript + Vite 8 SPA (Nginx)         │
│   - MUI / Recharts / Tabler     - React Router 7       │
│   - Axios Single-Flight Refresh - Inactivity Watcher   │
└───────────────────────────┬────────────────────────────┘
                            │ HTTPS (REST API / JSON)
                            ▼
┌────────────────────────────────────────────────────────┐
│                      STARS BACKEND                     │
│        ASP.NET Core 9 Web API (Kestrel 64-bit)         │
│   - Claims-based JWT RBAC      - RateLimiter Shield    │
│   - SecurityHeaders Middleware - IMemoryCache Probes   │
│   - DbContext Pooling (80)     - Response Compression  │
│   - Session Timeout Guard      - Global Error Handler  │
└───────┬───────────────────┬───────────────────┬────────┘
        │                   │                   │
        │ EF Core 9/Npgsql  │ HTTPS API         │ HTTPS / M2M
        ▼                   ▼                   ▼
┌───────────────────┐ ┌───────────────────┐ ┌─────────────────────────┐
│   PostgreSQL 16   │ │  Groq Cloud API   │ │  External Integrations  │
│ (Relational OLTP) │ │ (LLaMA 3.3 70B)   │ │ - Speedex Central SSO   │
│ - 36 Domain Tables│ │ - Suitability     │ │ - DMS API & Webhooks    │
│ - Composite Index │ │ - SLA Risk        │ │ - FOMS AR & Ledger Sync │
└───────────────────┘ └───────────────────┘ └─────────────────────────┘
```

---

## ASP.NET Core 9 Middleware Pipeline (`backend/Program.cs`)

Every incoming HTTP request traverses the middleware pipeline in the following deterministic order:

1. **Diagnostic & Health Endpoints:** `/`, `/api/health/live`, and `/api/health` are mapped before authentication to support Azure App Service liveness/readiness probes.
2. **Environment-Specific Middleware:**
   * `Development`: Maps OpenAPI (`MapOpenApi()`) and interactive **Scalar** docs (`MapScalarApiReference()`).
   * `Production`: Enforces `UseHsts()` and `UseHttpsRedirection()`.
3. **Security Headers (`app.UseSecurityHeaders()`):** Injects `X-Frame-Options`, `X-Content-Type-Options`, `Content-Security-Policy`, `X-Permitted-Cross-Domain-Policies`, and `Cross-Origin-Opener-Policy`.
4. **Response Compression (`app.UseResponseCompression()`):** Applies Brotli and Gzip (`CompressionLevel.Fastest`).
5. **Global Exception Handler (`app.UseExceptionHandler(...)`):** Logs unhandled exceptions server-side and returns a sanitized `ApiResponseDTO<object>.Failure(...)` JSON payload (`HTTP 500`) without exposing stack traces.
6. **CORS Policy (`app.UseCors("AllowFrontend")`):** Evaluates request origins against `CorsPolicyHelper.IsOriginAllowed(...)` with credential support.
7. **Rate Limiter (`app.UseRateLimiter()`):** Enforces sliding-window quotas on decorated authentication endpoints (`AuthRateLimit`).
8. **Authentication (`app.UseAuthentication()`):** Validates Bearer JWT signatures, issuer, audience, and lifetime (`ClockSkew = TimeSpan.Zero`).
9. **Audit Access Logging (`app.UseAuditLogAccessLogging()`):** Records authenticated access to sensitive endpoints.
10. **Authorization (`app.UseAuthorization()`):** Evaluates claims-based policies configured in `AuthorizationPolicies.ConfigurePolicies(...)`.
11. **Session Timeout Guard (`app.UseSessionTimeout(sessionSettings)`):** Validates active session state via `ISessionStateCache` (`MemorySessionStateCache`), returning `401` with `SESSION_TERMINATED`, `SESSION_TIMEOUT`, or `SESSION_SUPERSEDED` codes when invalidated.
12. **Controller Routing (`app.MapControllers()`):** Dispatches to the 31 REST controllers with `JsonStringEnumConverter` and `ReferenceHandler.IgnoreCycles`.

---

## Application Startup & Seeding Sequence

During startup (`backend/Program.cs`), the backend executes a non-crashing bootstrap sequence inside a scoped service provider:

1. **Idempotent Schema Verification:** `DatabaseStartupDdl.ApplyStartupDdlAsync(db)` ensures integration tables, KPI configurations, and multi-system user columns exist.
2. **EF Core Migrations:** `db.Database.MigrateAsync()` applies pending migrations from `backend/Migrations/`.
3. **Canonical Reference Data Seeding:**
   * `IDepartmentService.SeedDefaultDepartmentsAsync()` and `SeedDefaultPositionsAsync()`
   * `INotificationSettingsService.SeedDefaultSettingsAsync()`
   * `KpiDefaultSeeder.SeedDefaultKpiConfigurationAsync(db)`
4. **Background Workers:** Registers `BiomarkerScanService` as a hosted service (`AddHostedService<BiomarkerScanService>`) for periodic workload and SLA risk evaluation.

---

## Technology Stack

| Layer | Technology | Version / Configuration |
| :--- | :--- | :--- |
| **Backend Runtime** | ASP.NET Core Web API | `.NET 9.0` (`net9.0`), C# |
| **ORM & Data Access** | Entity Framework Core + Npgsql | `9.0.3`, `AddDbContextPool<AppDbContext>(poolSize: 80)` |
| **Database** | PostgreSQL | `16` (`postgres:16-alpine` locally; Azure Flexible Server in production) |
| **Frontend Framework** | React & TypeScript | React `18.3.1`, TypeScript `5.6.0`, Vite `8.0.9` (`@vitejs/plugin-react-swc`) |
| **Routing & HTTP** | React Router & Axios | `react-router-dom 7.14.1`, `axios 1.16.1` |
| **UI & Charts** | MUI, Emotion, Recharts, Lucide / Tabler | `@mui/material 9.3.1`, `@mui/x-date-pickers 9.11.0`, `recharts 3.8.1` |
| **Document Generation** | QuestPDF / ClosedXML / jsPDF | QuestPDF `2026.7.1`, ClosedXML `0.105.0`, jsPDF `4.2.1` + `html2canvas 1.4.1` |
| **Email Transport** | MailKit | `4.16.0` |
| **API Documentation** | Microsoft.AspNetCore.OpenApi + Scalar | OpenAPI `9.0.17`, Scalar `2.16.5` |
| **AI / LLM** | Groq Cloud API | `llama-3.3-70b-versatile` + `SuitabilityFallbackGenerator` |

---

## Backend Domain Modules (`backend/Modules/`)

| Module Directory | Scope |
| :--- | :--- |
| `Analytics` | Operational metrics, SLA risk calculation, `BiomarkerScanService` |
| `AuthenticationAndCredentials` | JWT issuance, `MemorySessionStateCache`, password lifecycle, SSO handshake |
| `DmsIntegration` | Outbound delivery dispatch, inbound status webhook, POD streaming |
| `Email` | `EmailService` (MailKit SMTP) and transactional templates |
| `FomsIntegration` | Accounts receivable sync, invoice endorsements, liquidation workflows |
| `Notifications` | Notification dispatch and per-user preference settings |
| `OrganizationalStructure` | Departments, teams, job positions, hierarchy trees, transfers |
| `PerformanceEvaluation` | Evaluation templates, 360 reviews, AI development plans, QuestPDF scorecards |
| `RoleBasedAccessControl` | Role definitions and `AuthorizationPolicies` |
| `TaskManagement` | Task FSM, subtasks, attachments, comments, templates, Groq suitability, duplicate detection |
| `UserAccountManagement` | Employee 201 administration, credential provisioning, deactivation/archiving |
| `Utilities` | `CorsPolicyHelper.cs`, `TokenHasher.cs`, `FileSignatureValidator.cs` |
