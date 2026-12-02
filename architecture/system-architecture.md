# System Architecture

STARS follows a decoupled client–server architecture separating presentation (`frontend/`), application logic and API contracts (`backend/`), relational persistence (`PostgreSQL 16`), and external machine-to-machine (M2M) integrations.

---

## High-Level Topology

```text
┌────────────────────────────────────────────────────────┐
│                     STARS FRONTEND                     │
│     React 18 + TypeScript + Vite 8 SPA (Nginx)         │
│   - Tailwind / MUI / Recharts   - React Router 7       │
│   - Axios Token Interceptor     - Inactivity Watcher   │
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
│ - Composite Index │ │ - Suitability     │ │ - DMS API & Webhooks    │
│ - Connection Pool │ │ - SLA Risk        │ │ - FOMS AR & Ledger Sync │
└───────────────────┘ └───────────────────┘ └─────────────────────────┘
```

---

## Technology Stack

| Layer | Technology | Version / Notes |
| :--- | :--- | :--- |
| **Backend Runtime** | ASP.NET Core Web API | `.NET 9.0` (`net9.0`), C# |
| **ORM & Data Access** | Entity Framework Core + Npgsql | `9.0.3`, `AddDbContextPool` (size `80`) |
| **Database** | PostgreSQL | `16` (`postgres:16-alpine` locally; Azure Flexible Server in production) |
| **Frontend Framework** | React & TypeScript | React `18.3.1`, TypeScript `5.6.0`, Vite `8.0.9` (`@vitejs/plugin-react-swc`) |
| **Routing & HTTP** | React Router & Axios | `react-router-dom 7.14.1`, `axios 1.16.1` |
| **UI & Charts** | MUI, Emotion, Recharts, Lucide / Tabler | `@mui/material 9.3.1`, `recharts 3.8.1`, `lucide-react 1.9.0` |
| **Document Generation** | QuestPDF (Server) / jsPDF + html2canvas (Client) / ClosedXML | Server PDF (`2026.7.1`), Excel export (`0.105.0`), client PDF (`4.2.1`) |
| **Email Transport** | MailKit | `4.16.0` |
| **API Specification** | OpenAPI & Scalar | `Microsoft.AspNetCore.OpenApi 9.0.17`, `Scalar.AspNetCore 2.16.5` |
| **AI / LLM** | Groq Cloud API | `llama-3.3-70b-versatile` with local heuristic fallback |
| **Containerization** | Docker & Docker Compose | Multi-stage `Dockerfile` running as non-root `appuser` |

---

## Backend Module Structure (`backend/`)

The backend organizes business logic into 12 domain modules under `backend/Modules/` exposed through 31 REST controllers under `backend/Controllers/`:

| Module Directory | Responsibility |
| :--- | :--- |
| `backend/Modules/Analytics/` | Operational analytics, biomarker scanning, and SLA risk evaluation |
| `backend/Modules/AuthenticationAndCredentials/` | JWT issuance, refresh token hashing, password reset, email verification, and SSO |
| `backend/Modules/DmsIntegration/` | Outbound DMS order dispatch, inbound status webhook processing, POD retrieval |
| `backend/Modules/Email/` | MailKit SMTP dispatching and notification templates |
| `backend/Modules/FomsIntegration/` | Accounts receivable ledger sync, invoice endorsements, liquidation corrections |
| `backend/Modules/Notifications/` | Real-time user alerts and per-user notification preference management |
| `backend/Modules/OrganizationalStructure/` | Department hierarchy, teams, job positions, and employee transfers |
| `backend/Modules/PerformanceEvaluation/` | Evaluation cycles, templates, 360 scorecards, and QuestPDF report generation |
| `backend/Modules/RoleBasedAccessControl/` | Role definitions, claim-based policies, and permission enforcement |
| `backend/Modules/TaskManagement/` | Task FSM, subtasks, attachments, comments, templates, and duplicate detection |
| `backend/Modules/UserAccountManagement/` | User provisioning, 201 employee profiles, deactivation, and archiving |
| `backend/Modules/Utilities/` | Shared helpers including `CorsPolicyHelper.cs`, `TokenHasher.cs`, `FileSignatureValidator.cs` |

---

## Frontend Application Structure (`frontend/src/`)

The React SPA separates role-specific workspaces, reusable UI components, and typed API service clients:

* **`frontend/src/Pages/`**: Role-scoped dashboards (`SystemAdmin_Dashboard`, `OpAdmin_Dashboard`, `OpEmployee_Dashboard`), `EmergingTechAI`, and authentication flows (`login_page`, `onboarding_page`, `email_verification_page`, `forgotpassword_page`, `resetpassword_page`, `set_password_page`, `change_password`, `account_locked`).
* **`frontend/src/services/`**: Typed API clients and utilities (`aiService.ts`, `analyticsService.ts`, `employeeDashboardService.ts`, `kpiService.ts`, `performanceEvaluationService.ts`, `suitabilityCache.ts`, `taskTitleUtils.ts`).
* **`frontend/src/components/`**: Shared Kanban boards, modals, navigation headers, filters, and Recharts visualizations.
* **`frontend/src/config/` & `frontend/src/utils/`**: Environment configuration, Axios interceptors, and cross-tab session synchronization.
