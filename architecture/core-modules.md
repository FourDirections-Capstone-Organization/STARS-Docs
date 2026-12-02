# Core Functional Modules

---

## 1. Task Lifecycle & Workload Management

Task progression is governed by a strict finite state machine (FSM) enforced at the service layer (`backend/Modules/TaskManagement/`):

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> InProgress : Start
    InProgress --> InReview : Submit for Review
    InProgress --> OnHold : Hold
    OnHold --> InProgress : Resume
    InReview --> Completed : Approve
    InReview --> InProgress : Push-Back (Remarks Required)
    Pending --> Cancelled : Cancel
    InProgress --> Cancelled : Cancel
    InReview --> Cancelled : Cancel
    Completed --> [*]
    Cancelled --> [*]
```

* **Approval & Push-Back:** Coordinators and Managers approve reviewed tasks or return them to `In Progress` with mandatory revision remarks.
* **Workspace Views:** Supports **Kanban Board** (drag-and-drop lane transitions), **List View** (sortable, filterable data table), and **Deadline Calendar** (date-only and time-sensitive milestones).
* **Supporting Features:**
  * Subtask checklists and threaded comments (`TaskCommentController.cs`) with author-protected soft deletion (`IsDeleted`).
  * Binary magic-byte inspected file attachments (`AttachmentController.cs`).
  * Department-scoped task templates (`TaskTemplateController.cs`).
  * Levenshtein token similarity duplicate detection (`DuplicateController.cs`, `IDuplicateDetectionService`).

---

## 2. AI Suitability & Recommendation Engine

STARS ranks candidate employees for task assignment using a weighted multi-factor model (`SuitabilityController.cs`, `RecommendationController.cs`):

{% code title="Suitability Scoring Formula" %}
```text
Suitability Score = (0.35 × Workload Factor)
                  + (0.25 × Experience Factor)
                  + (0.40 × Recommendation Score)
```
{% endcode %}

* **Workload Factor (`0.35`):** Inversely proportional to the candidate's active task count (`Pending`, `InProgress`, `InReview`).
* **Experience Factor (`0.25`):** Weighted count of historical completed tasks matching the task classification (`Routine` vs. `Special`).
* **Recommendation Score (`0.40`):** Normalized composite of prior evaluation ratings across Timeliness, Work Quality, and Communication.

### LLM Reasoning & Deterministic Fallback

* **Groq API Integration:** Queries `llama-3.3-70b-versatile` to generate natural-language rationales explaining candidate rankings.
* **Algorithmic Fallback:** If the external LLM service is unconfigured, unreachable, or rate-limited, `SuitabilityFallbackGenerator` computes deterministic explanations so task allocation remains uninterrupted.
* **SLA Risk & Biomarker Scanning:** `BiomarkerScanService` (`AnalyticsBiomarkerController.cs`, `SlaRiskController.cs`) evaluates open tasks against `BiomarkerThresholds` to emit early-warning alerts for tasks approaching SLA expiration.

---

## 3. Performance Evaluations & 360 Scorecards

Managed via `PerformanceEvaluationController.cs` and `backend/Modules/PerformanceEvaluation/`:

* **Evaluation Cycles & Templates:** Structured review periods for departments, teams, or individuals with configurable criteria and rating bands.
* **Scorecards & Exports:** Interactive Recharts visualizations in the frontend and server-side PDF report generation via **QuestPDF** (`ReportController.cs`).

---

## 4. Configurable KPI Calculation Engine

Managed via `KpiController.cs`:

* **Safe Expression Evaluation:** `SafeFormulaParser` parses and evaluates department-defined mathematical KPI formulas (for example, `(TasksCompleted / TasksAssigned) * 100`) without dynamic code execution.
* **System Variables:** `KpiVariableRegistry` exposes verified operational metrics including completed tasks, overdue counts, average turnaround time, and evaluation averages.

---

## 5. Organizational Structure & User Administration

* **Hierarchy & Teams:** `DepartmentController.cs`, `TeamController.cs`, `JobPositionController.cs`, and `HierarchyController.cs` maintain the organizational tree.
* **Employee Administration:** `UserController.cs`, `ProfileController.cs`, and `TransferController.cs` manage digital 201 records, cross-department transfer workflows, multi-system permissions (`AllowedSystems`), and soft account archiving that preserves audit logs (`AuditLogController.cs`).
