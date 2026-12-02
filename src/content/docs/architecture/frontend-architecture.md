---
title: "Frontend SPA Architecture"
description: "STARS technical documentation — Frontend SPA Architecture"
---

The STARS frontend (`frontend/`) is a **React 18.3 / TypeScript 5.6** Single Page Application bundled with **Vite 8.0** (`@vitejs/plugin-react-swc`) and served via **Nginx Alpine** in production.

---

## Directory Layout (`frontend/src/`)

| Path | Responsibility |
| :--- | :--- |
| `frontend/src/main.tsx` | Application entry point, React Router 7 configuration, Axios base URL, and global request/response interceptors |
| `frontend/src/api.ts` | Shared API endpoint helpers and HTTP configuration |
| `frontend/src/Pages/` | Role-scoped dashboards (`SystemAdmin_Dashboard`, `OpAdmin_Dashboard`, `OpEmployee_Dashboard`), `EmergingTechAI`, and auth screens |
| `frontend/src/services/` | Typed domain service modules (`aiService.ts`, `analyticsService.ts`, `employeeDashboardService.ts`, `kpiService.ts`, `performanceEvaluationService.ts`, `suitabilityCache.ts`, `taskTitleUtils.ts`) |
| `frontend/src/components/` | Reusable Kanban boards, filterable `DataTable` views, KPI formula modals, and Recharts analytics panels |
| `frontend/src/config/` & `utils/` | Runtime URL resolution, Speedex Central SSO bootstrap (`bootstrapIncomingAuth`), and cross-tab auth synchronization (`AuthSyncWatcher`) |

---

## Role-Scoped Workspaces (`frontend/src/Pages/`)

* **`SystemAdmin_Dashboard`**: Global administrative overview, user/201 provisioning, department hierarchy, KPI formula configuration, audit logs, and system-wide analytics.
* **`OpAdmin_Dashboard`**: Operational coordinator workspace for task allocation, AI suitability review, push-back approvals, DMS delivery monitoring, and FOMS collection tracking.
* **`OpEmployee_Dashboard`**: Employee workspace with Kanban/List/Calendar task views, subtask completion, attachments, personal KPI scorecards, and performance review history.
* **`EmergingTechAI`**: Dedicated analytics view for AI suitability explanations, biomarker scans, and SLA risk telemetry.
* **Authentication & Onboarding Pages**: `login_page`, `onboarding_page`, `email_verification_page`, `forgotpassword_page`, `resetpassword_page`, `set_password_page`, `change_password`, `terms_and_conditions`, and `account_locked`.

---

## Authentication & Token Refresh Pipeline (`frontend/src/main.tsx`)

```mermaid
flowchart LR
    REQ["API Request\nBearer JWT"] --> CHECK{"HTTP 401?"}
    CHECK -->|"No"| OK["Return Response"]
    CHECK -->|"SESSION_TERMINATED / TIMEOUT"| SSO["Redirect to Speedex SSO"]
    CHECK -->|"SESSION_SUPERSEDED"| MODAL["Show Concurrent Session Modal"]
    CHECK -->|"Access Token Expired"| QUEUE["Single-Flight Refresh Queue"]
    QUEUE -->|"POST /api/auth/refresh-token"| REPLAY["Replay Queued Requests"]
```

All outgoing API requests attach the Bearer access token from `localStorage.getItem('authToken')`. Responses pass through a centralized Axios response interceptor implementing **single-flight token refresh** and **session state handling**:

1. **Heartbeat Exclusion:** Requests carrying the `X-Heartbeat` header bypass retry/redirect handling.
2. **Account Lockout / Deactivation (`HTTP 401`):** If the response indicates a deactivated or locked account, client state is cleared and the user is navigated to `/account_locked?employeeNumber=...`.
3. **Concurrent Session Detection (`SESSION_SUPERSEDED`):** Invokes `notifySessionSuperseded(msg)` to display a concurrent-session warning modal when another login supersedes the active session.
4. **Forced Termination & Inactivity (`SESSION_TERMINATED` / `SESSION_TIMEOUT`):** Clears local storage and redirects to Speedex Central SSO (`?action=logout&reason=...&system=stars`).
5. **Single-Flight Refresh Queue:** On standard `401` access-token expiration, the interceptor sets `isRefreshing = true`, queues concurrent failed requests in `failedQueue`, exchanges `refreshToken` once via `POST /api/auth/refresh-token`, and replays queued requests with the refreshed Bearer token.

