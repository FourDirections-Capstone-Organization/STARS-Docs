# REST API Reference

The STARS backend exposes a RESTful JSON API built with ASP.NET Core 9. Interactive OpenAPI 3.0 documentation and live request testing are available via **Scalar** when running locally:

{% code title="Interactive OpenAPI Endpoint" %}
```text
http://localhost:5100/scalar/v1
```
{% endcode %}

---

## Authentication & Authorization

* **Scheme:** Bearer JWT (`Authorization: Bearer <access_token>`) issued via `AuthController.cs`.
* **RBAC Enforcement:** Endpoints enforce claims-based role policies (`System Manager`, `Coordinator`, `Dispatcher`, `Encoder`, `Courier`) and department-scoped ownership checks.
* **Rate Limiting:** Sensitive authentication endpoints (`POST /api/auth/login` and `EmailVerificationController.cs`) apply a sliding-window rate limiter (`AuthRateLimit`: **30 requests/minute per IP**, queue limit `10`), returning HTTP `429 Too Many Requests` when exceeded.
* **Session Timeout:** `SessionTimeoutMiddleware.cs` validates active session timestamps and returns HTTP `401 Unauthorized` (`SESSION_TERMINATED`) for expired or revoked sessions.

---

## Health Probes

| Method | Endpoint | Behavior |
| :--- | :--- | :--- |
| `GET` | `/api/health/live` | Fast liveness check with zero database I/O for Azure App Service probes. |
| `GET` | `/api/health` | Readiness check backed by `IMemoryCache` (`10s` TTL) to protect the PostgreSQL connection pool during traffic spikes. |

---

## Controller Inventory (`backend/Controllers/`)

### Authentication, Users & Organization

| Controller | Primary Responsibility |
| :--- | :--- |
| `AuthController.cs` | Login, JWT refresh, logout, password change/reset, and SSO token exchange |
| `EmailVerificationController.cs` | Rate-limited email verification token issuance and confirmation |
| `UserController.cs` | User CRUD, multi-system provisioning, deactivation, and archiving |
| `ProfileController.cs` | Authenticated user profile updates (with non-manager field stripping) |
| `RoleController.cs` | Role listing and permission mapping |
| `DepartmentController.cs` | Department management and scoped queries |
| `TeamController.cs` | Team roster creation and membership management |
| `JobPositionController.cs` | Job title definitions and assignments |
| `HierarchyController.cs` | Organizational tree retrieval |
| `TransferController.cs` | Cross-department employee transfer requests and approvals |

### Task Management & Collaboration

| Controller | Primary Responsibility |
| :--- | :--- |
| `TaskController.cs` | Task CRUD, FSM state transitions, approvals, and push-back workflows |
| `TaskCommentController.cs` | Threaded comments, soft deletion, and comment attachment downloads |
| `AttachmentController.cs` | Task attachment upload (magic-byte validated) and BOLA-protected streaming |
| `TaskTemplateController.cs` | Reusable department-scoped task blueprints |
| `DuplicateController.cs` | Levenshtein token similarity checks to prevent duplicate task creation |
| `AnnouncementController.cs` | Organization-wide and department announcements |
| `NotificationController.cs` | In-app notification feed and read-state management |
| `NotificationSettingsController.cs` | Per-user notification preferences |

### AI, Analytics, Performance & Reporting

| Controller | Primary Responsibility |
| :--- | :--- |
| `SuitabilityController.cs` | Multi-factor employee suitability scoring and Groq LLM rationale |
| `RecommendationController.cs` | Task assignment recommendations |
| `ExpertSystemConfigController.cs` | Configuration of scoring weights and recommendation parameters |
| `AnalyticsBiomarkerController.cs` | Biomarker thresholds and automated workload anomaly scans |
| `SlaRiskController.cs` | SLA risk predictions and early-warning metrics |
| `DashboardController.cs` | Aggregated operational dashboard KPIs and summaries |
| `KpiController.cs` | Custom KPI formulas (`SafeFormulaParser`) and variable registry |
| `PerformanceEvaluationController.cs` | Evaluation cycles, templates, submissions, and 360 scorecards |
| `ReportController.cs` | Server-side PDF (QuestPDF) and Excel (ClosedXML) report exports |
| `AuditLogController.cs` | Immutable operational audit trail queries |

### External Integrations

| Controller | Primary Responsibility |
| :--- | :--- |
| `DmsIntegrationController.cs` | Outbound delivery dispatch, inbound status webhook (`POST /api/integration/dms/status`), and POD retrieval |
| `FomsIntegrationController.cs` | Accounts receivable ledger sync, invoice endorsements, and liquidation corrections |
| `FomsExportController.cs` | Financial report exports and reconciliation summaries |
