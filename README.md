# STARS Documentation

**STARS (Speedex Task Allocation and Recommendation System)** is a web-based workload management, task allocation, and operational dispatch platform built for logistics and cross-departmental operations.

The system consists of an **ASP.NET Core 9 Web API** (`backend/`) backed by **PostgreSQL 16** and a **React 18 / TypeScript** single-page application (`frontend/`). It integrates with **Groq API** (`llama-3.3-70b-versatile`) for employee suitability recommendations, the **Delivery Management System (DMS)** for courier dispatch and webhooks, the **Financial Operations Management System (FOMS)** for accounts receivable workflows, and **Speedex Central SSO** for unified authentication.

---

## Core Capabilities

| Domain | Summary | Primary Codebase Locations |
| :--- | :--- | :--- |
| **Task Lifecycle Management** | Enforces a finite state machine across Kanban, List, and Calendar views with subtasks, attachments, comments, and duplicate detection. | `backend/Modules/TaskManagement/`, `backend/Controllers/TaskController.cs` |
| **AI Suitability & SLA Risk** | Computes multi-factor employee suitability scores using workload, experience, and evaluation ratings, backed by Groq LLM reasoning and deterministic heuristics. | `backend/Controllers/SuitabilityController.cs`, `backend/Controllers/SlaRiskController.cs` |
| **DMS Integration** | Dispatches outbound delivery orders, generates waybills (`WB-YYYY-XXXXXX`), processes live courier status webhooks, and retrieves Proof of Delivery (POD) files. | `backend/Modules/DmsIntegration/`, `backend/Controllers/DmsIntegrationController.cs` |
| **FOMS Integration** | Synchronizes accounts receivable ledgers, physical invoice endorsements, liquidation corrections, and aging analytics. | `backend/Modules/FomsIntegration/`, `backend/Controllers/FomsIntegrationController.cs` |
| **Performance & KPIs** | Manages 360-degree evaluation cycles, QuestPDF scorecard exports, and a formula-based KPI calculation engine. | `backend/Modules/PerformanceEvaluation/`, `backend/Controllers/KpiController.cs` |
| **Identity, RBAC & SSO** | Claims-based JWT authentication, department-scoped role access control, 201 employee file administration, and Speedex Central SSO. | `backend/Modules/AuthenticationAndCredentials/`, `backend/Modules/RoleBasedAccessControl/` |

---

## Quick Links

* **Unified Portal & Central Login (Speedex System):** [https://speedex-system.vercel.app/](https://speedex-system.vercel.app/) ([Repository: Hermione-Benitez/Capstone-Frontend-Integration](https://github.com/Hermione-Benitez/Capstone-Frontend-Integration))
* **STARS Source Repository:** [FourDirections-Capstone-Organization/STARS](https://github.com/FourDirections-Capstone-Organization/STARS)
* **CI/CD Pipeline Dashboard:** [STARS CI/CD Observability](https://fourdirections-capstone-organization.github.io/stars-cicd-dashboard/)
* **Interactive OpenAPI Docs (Local):** `http://localhost:5100/scalar/v1`

## Project Team

| Role | Member | Scope |
| :--- | :--- | :--- |
| **Project Manager / Scrum Master** | Vanessa Reuteras | Governance, milestone tracking, sprint facilitation |
| **Business Analyst / QA** | Kenneth Yulip | Functional specifications, test strategy, verification |
| **Frontend Developer** | Hermione Benitez | React SPA architecture, UI implementation, system integration |
| **Backend Developer** | John Angelo Mikhail Reveche | ASP.NET Core API, EF Core data layer, security controls, cloud deployment |
