---
title: "REST API Reference"
description: "STARS technical documentation — REST API Reference"
---

The STARS backend exposes a RESTful JSON API built on **ASP.NET Core 9** with string-serialized enums (`JsonStringEnumConverter`) and cycle-safe serialization (`ReferenceHandler.IgnoreCycles`).

When running in `Development`, interactive OpenAPI 3.0 documentation and live Bearer-authenticated request execution are served via **Scalar** at:

```text
http://localhost:5100/scalar/v1
```

---

## Authentication, Rate Limits & Health Probes

* **Bearer JWT:** Include `Authorization: Bearer <access_token>` on all protected routes. Token lifetime validation enforces `ClockSkew = TimeSpan.Zero`.
* **Sliding-Window Rate Limit (`AuthRateLimit`):** Applied to `POST /api/auth/login` and `EmailVerificationController.cs` (`30 requests/minute` per IP, queue limit `10`, returning `HTTP 429`).
* **Diagnostic & Health Endpoints (`backend/Program.cs`):**

| Method | Route | Behavior |
| :--- | :--- | :--- |
| `GET` | `/` | Service metadata (`service`, `status`, `environment`, `timestamp`). |
| `GET` | `/api/health/live` | Zero-DB liveness probe for Azure App Service. |
| `GET` | `/api/health` | Readiness probe cached for `10s` in `IMemoryCache`; verifies PostgreSQL connectivity and FOMS table readiness. |

---

## Endpoint Reference by Domain

### 1. Authentication & Onboarding

> **Controllers:** `AuthController.cs`, `EmailVerificationController.cs`

| Method | Route | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticates user credentials and issues JWT + refresh token. |
| `POST` | `/api/auth/refresh-token` | Rotates access token using an active refresh token. |
| `POST` | `/api/auth/logout` | Terminates active session and revokes refresh token. |
| `GET` | `/api/auth/me` | Returns authenticated user profile and active claims. |
| `GET` | `/api/auth/ping` | Lightweight authenticated session heartbeat. |
| `POST` | `/api/auth/change-password` | Changes password and immediately revokes active refresh tokens. |
| `POST` | `/api/auth/forgot-password` | Dispatches password reset link (anti-enumeration uniform response). |
| `POST` | `/api/auth/reset-password` | Completes password reset using SHA-256 verified token. |
| `POST` | `/api/auth/verify-password` | Re-verifies current password before sensitive actions. |
| `POST` | `/api/auth/accept-terms` | Records Terms & Conditions acceptance. |
| `GET` | `/api/auth/onboarding-status/{employeeNumber}` | Checks employee onboarding completion state. |
| `POST` | `/api/auth/complete-onboarding` | Finalizes initial account onboarding. |
| `POST` | `/api/email-verification/verify` | Verifies email confirmation token. |
| `POST` | `/api/email-verification/resend` | Re-sends verification email (rate-limited, Origin/Referer validated). |
| `POST` | `/api/email-verification/admin-resend/{userId}` | Manager-triggered verification email resend. |
| `GET` | `/api/email-verification/status/{userId}` | Retrieves email verification state for a user. |

---

### 2. Users, Roles & Organization

> **Controllers:** `UserController.cs`, `ProfileController.cs`, `RoleController.cs`, `DepartmentController.cs`, `TeamController.cs`, `JobPositionController.cs`, `HierarchyController.cs`, `TransferController.cs`

| Method | Route | Description |
| :--- | :--- | :--- |
| `POST` | `/api/user/register` | Provisions a new employee account (`AllowedSystems` scoped). |
| `GET` / `PUT` | `/api/user`, `/api/user/{id}` | Lists users or updates user records. |
| `GET` | `/api/user/employee-number/{employeeNumber}` | Looks up employee by canonical employee number. |
| `GET` | `/api/user/next-employee-number` | Generates the next sequential employee number. |
| `POST` | `/api/user/{id}/resend-credentials` | Re-dispatches temporary login credentials (redacted in logs). |
| `PATCH` | `/api/user/{id}/deactivate` / `activate` | Soft-deactivates (revoking sessions) or reactivates an account. |
| `PUT` | `/api/profile/update-profile` | Self-service profile update (non-manager privileged fields stripped). |
| `GET` | `/api/role`, `/api/role/my-permissions` | Lists roles and retrieves caller permission set. |
| `PATCH` | `/api/role/user/{userId}/role` | Updates assigned role for a user. |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/department`, `/api/department/rosters` | Department CRUD, rosters, and employee assignment (`POST /api/department/assign`). |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/team`, `/api/team/{id}/members`, `/api/team/{id}/workload` | Team management, member reassignment, and team workload queries. |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/job-positions` | Job position CRUD. |
| `GET` | `/api/hierarchy/structure`, `/api/hierarchy/employee/{id}/dashboard` | Organizational tree, search, and employee hierarchy dashboard. |
| `POST` | `/api/transfer/{userId}` | Executes cross-department employee transfer. |

---

### 3. Tasks, Comments & Attachments

> **Controllers:** `TaskController.cs`, `TaskCommentController.cs`, `AttachmentController.cs`, `TaskTemplateController.cs`, `DuplicateController.cs`

| Method | Route | Description |
| :--- | :--- | :--- |
| `POST` / `GET` / `PUT` / `DELETE` | `/api/task`, `/api/task/{id}` | Task creation, filtered listing, detail retrieval, update, and soft delete. |
| `GET` | `/api/task/assignable-users` | Returns eligible assignees for task allocation. |
| `PATCH` | `/api/task/{id}/status`, `progress`, `review`, `hold`, `resume`, `cancel`, `restore` | Executes FSM state transitions, approvals/push-backs, and bin restoration. |
| `GET` / `DELETE` | `/api/task/bin-records/{userId?}`, `/api/task/empty-bin/{userId?}` | Soft-deleted recycle bin retrieval and permanent purge. |
| `POST` / `GET` / `PUT` / `DELETE` | `/api/tasks/{taskId}/comments` | Threaded task comments and attachment streaming (`{commentId}/attachments/{attachmentId}/download`). |
| `POST` / `GET` / `DELETE` | `/api/tasks/{taskId}/attachments`, `/api/attachments/{id}/download` | Magic-byte validated file upload and BOLA-guarded download. |
| `POST` / `GET` / `PUT` / `DELETE` | `/api/tasktemplate`, `/api/tasktemplate/{id}/deploy` | Department task blueprint management and one-click deployment. |
| `POST` | `/api/duplicate/check`, `/api/duplicate/decision` | Levenshtein similarity duplicate check and coordinator override decision. |

---

### 4. AI, Analytics, KPIs & Reporting

> **Controllers:** `SuitabilityController.cs`, `RecommendationController.cs`, `ExpertSystemConfigController.cs`, `SlaRiskController.cs`, `AnalyticsBiomarkerController.cs`, `DashboardController.cs`, `KpiController.cs`, `PerformanceEvaluationController.cs`, `ReportController.cs`, `AuditLogController.cs`, `NotificationController.cs`, `NotificationSettingsController.cs`, `AnnouncementController.cs`

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks/{taskId}/suitability`, `/api/suitability/preview` | Computes multi-factor candidate suitability scores. |
| `GET` | `/api/tasks/{taskId}/suitability/{employeeId}/explain` | Generates Groq LLM (or heuristic fallback) suitability rationale. |
| `GET` | `/api/tasks/{taskId}/sla-risk`, `/api/tasks/{taskId}/sla-risk/explain` | Computes SLA risk score and natural-language risk explanation. |
| `GET` / `POST` | `/api/analytics/biomarker/latest`, `history`, `trigger-scan` | Retrieves or triggers `BiomarkerScanService` workload scans. |
| `GET` / `PUT` | `/api/admin/expert-system/config` | Manages AI suitability weighting parameters. |
| `GET` | `/api/dashboard/metrics`, `workload/department`, `employee-availability` | Operational dashboard aggregates and availability metrics. |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/kpi/configurations`, `/api/kpi/evaluate`, `/api/kpi/scorecard`, `/api/kpi/formula/test` | Custom KPI formulas, variable registry (`/api/kpi/variables`), scorecards, and exports. |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/performance/templates`, `/api/performance/reviews`, `ratings`, `transition`, `ai-recommend`, `development-plan` | 360 performance evaluation lifecycle, AI recommendations, development plans, and CSV/PDF export. |
| `GET` / `POST` | `/api/reports/kpi`, `performance`, `task-completion`, `operational-summary`, `financial`, `export` | Server-side PDF (QuestPDF) and Excel (ClosedXML) reporting endpoints. |
| `GET` / `POST` | `/api/audit-logs`, `/api/audit-logs/my`, `/api/audit-logs/{id}/export` | Operational audit log queries and exports. |
| `GET` / `POST` / `PATCH` | `/api/notification`, `/api/notificationsettings`, `/api/announcement` | In-app notifications, preferences, and organization announcements. |

