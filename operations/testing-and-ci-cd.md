# Testing, CI/CD & Cloud Deployment

---

## Automated Testing

STARS maintains automated test suites across both backend and frontend layers totaling **1,693 passing tests**.

### Backend Suite (`dotnet test`)

{% code title="PowerShell — Run Backend Tests" %}
```powershell
dotnet test backend/Tests/Backend.Tests.csproj
```
{% endcode %}

* **Coverage:** **1,120 tests** covering JWT authentication, RBAC role stripping, task FSM transitions, attachment magic-byte validation, BOLA guards, DMS webhooks, FOMS ledger synchronization, and security hardening controls.

### Frontend Suite (`Vitest` & `Playwright`)

{% code title="PowerShell — Run Frontend Unit & Component Tests" %}
```powershell
npm --prefix frontend test -- --run
```
{% endcode %}

* **Coverage:** **573 tests** across 57 test files verifying UI components, modals, role-based navigation, deep linking, and Recharts analytics.
* End-to-end tests are configured via Playwright (`npm --prefix frontend run test:e2e`).

---

## CI/CD Pipelines (GitHub Actions)

Pipeline automation is defined under `.github/workflows/`:

| Pipeline | Workflow File | Trigger | Stages |
| :--- | :--- | :--- | :--- |
| **Continuous Integration** | `.github/workflows/ci.yml` | `push` and `pull_request` on all branches | `Backend (.NET)` build/test, `Frontend (React + Vite)` build/test, and `Docker Images` validation |
| **Continuous Deployment** | `.github/workflows/refactoring-bug-fix_stars.yml` | `push` to `refactoring/bug-fix` or `workflow_dispatch` | `.NET 9` Release build, `dotnet test`, `dotnet publish`, artifact upload, and **Azure Web App** deployment |

{% hint style="info" %}
**Public CI/CD Pipeline Dashboard:** Live execution history, DORA-style KPIs (Success Rate, Change Failure Rate, MTTR), duration trends, and stage-by-stage job logs are publicly observable at [https://fourdirections-capstone-organization.github.io/stars-cicd-dashboard/](https://fourdirections-capstone-organization.github.io/stars-cicd-dashboard/).
{% endhint %}

---

## Cloud Runtime & Performance Tuning (Microsoft Azure)

STARS is deployed on **Azure App Service** (64-bit Linux container) backed by **Azure Database for PostgreSQL Flexible Server**:

* **AlwaysOn & HTTP/2.0:** Eliminates container cold starts and multiplexes concurrent API traffic.
* **Connection & DbContext Pooling:** Uses `AddDbContextPool<AppDbContext>(poolSize: 80)` alongside tuned Npgsql pool settings:

{% code title="Npgsql Connection Pool Settings" %}
```csharp
csb.MaxPoolSize = 75;
csb.MinPoolSize = 10;
csb.ConnectionLifetime = 300;
csb.Timeout = 15;
csb.CommandTimeout = 30;
```
{% endcode %}

* **Indexing & Query Optimization:** Composite B-Tree indexes on `(Status, AssignedDepartmentId, Deadline)`, `CreatedAt`, and `DmsWaybillNo`, paired with `.AsNoTracking()` and eager `.Include(...)` to eliminate N+1 queries.
* **Response Compression:** Brotli and Gzip (`CompressionLevel.Fastest`) applied to JSON and text payloads.
