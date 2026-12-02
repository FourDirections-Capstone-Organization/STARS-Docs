---
title: "Database Schema & Data Model"
description: "STARS technical documentation — Database Schema & Data Model"
---

STARS persists all operational, analytical, and integration state in **PostgreSQL 16** through **Entity Framework Core 9** (`backend/Data/AppDbContext.cs`).

---

## Domain Entity Catalog (`AppDbContext`)

`AppDbContext` defines **36 `DbSet<T>` entity collections** grouped across six functional domains:

### 1. Organization & Identity
| `DbSet` Property | Entity Model | Purpose |
| :--- | :--- | :--- |
| `Users` | `User` | Employee 201 records, credentials, SHA-256 token hashes, `AllowedSystems`, session timestamps |
| `Departments` | `Department` | Organizational department hierarchy and metadata |
| `JobPositions` | `JobPosition` | Standardized job titles linked to departments |
| `Teams` | `Team` | Operational sub-teams within departments |
| `TeamMembers` | `TeamMember` | Join table mapping users to teams |

### 2. Task Management & Collaboration
| `DbSet` Property | Entity Model | Purpose |
| :--- | :--- | :--- |
| `Tasks` | `Models.Task` | Core task records, FSM status, priority, deadlines, soft-delete bin state |
| `TaskAssignments` | `TaskAssignment` | Many-to-many assignment records linking tasks to employees |
| `TaskAttachments` | `TaskAttachment` | Metadata and storage references for magic-byte validated task files |
| `TaskComments` | `TaskComment` | Threaded task comments with author-protected `IsDeleted` flag |
| `TaskCommentAttachments` | `TaskCommentAttachment` | Validated file attachments linked to specific comments |
| `TaskTemplates` | `TaskTemplate` | Reusable department-scoped task blueprints |
| `Recommendations` | `Recommendation` | Historical task-level assignment recommendations |

### 3. Communications, Notifications & Governance
| `DbSet` Property | Entity Model | Purpose |
| :--- | :--- | :--- |
| `Notifications` | `Notification` | Per-user alert feed and read state |
| `NotificationSettings` | `NotificationSettings` | User notification channel and category preferences |
| `Announcements` | `Announcement` | Organization-wide and department broadcasts |
| `AnnouncementAcknowledgments` | `AnnouncementAcknowledgment` | Read-receipt audit records per user |
| `AnnouncementComments` | `AnnouncementComment` | Discussion threads attached to announcements |
| `AuditLogs` | `AuditLog` | Immutable operational and administrative action records |
| `BiomarkerAlerts` | `BiomarkerAlert` | Early-warning SLA risk and workload anomaly alerts |

### 4. DMS Integration
| `DbSet` Property | Entity Model | Purpose |
| :--- | :--- | :--- |
| `TaskDeliveryDetails` | `TaskDeliveryDetail` | Waybill numbers (`DmsWaybillNo`), courier status, driver pairing, recipient sign-off, POD references |
| `DmsDeliveryPerformances` | `DmsDeliveryPerformance` | Batched courier delivery performance metrics synced from DMS |

### 5. FOMS Integration
| `DbSet` Property | Entity Model | Purpose |
| :--- | :--- | :--- |
| `FomsClientAccounts` | `FomsClientAccount` | Synchronized client master records and assigned account coordinators |
| `FomsClientFinancialStatuses` | `FomsClientFinancialStatus` | Client balances, overdue flags, and aging status |
| `TaskFomsInvoiceDetails` | `TaskFomsInvoiceDetail` | Physical invoice endorsement details linked to STARS tasks |
| `TaskFomsCollectionDetails` | `TaskFomsCollectionDetail` | Collection task outcomes and follow-up tracking |
| `TaskFomsLiquidationDetails` | `TaskFomsLiquidationDetail` | Cash/voucher liquidation correction submissions and callbacks |

### 6. KPI Engine & Performance Evaluations
| `DbSet` Property | Entity Model | Purpose |
| :--- | :--- | :--- |
| `KpiConfigurations` | `KpiConfiguration` | Department/role KPI configuration sets |
| `KpiItems` | `KpiItem` | Individual KPI definitions, weightings, and `SafeFormulaParser` expressions |
| `EvaluationTemplates` | `EvaluationTemplate` | Reusable performance evaluation templates |
| `EvaluationSections` | `EvaluationSection` | Grouped sections within an evaluation template |
| `EvaluationCriteria` | `EvaluationCriterion` | Measurable evaluation criteria under each section |
| `RatingBands` | `RatingBand` | Score thresholds and qualitative performance bands |
| `PerformanceReviews` | `PerformanceReview` | Employee review instances and workflow states |
| `CriterionRatings` | `CriterionRating` | Recorded per-criterion scores and remarks |
| `AiRecommendations` | `AiRecommendation` | AI-generated evaluation insights per review |
| `DevelopmentPlanItems` | `DevelopmentPlanItem` | Actionable employee growth and development milestones |

---

## Connection Pooling & Indexing

### Runtime Pool Defaults (`backend/Program.cs`)
If not explicitly overridden in the connection string, `Program.cs` enforces the following Npgsql pool parameters alongside EF Core's `AddDbContextPool<AppDbContext>(poolSize: 80)`:

```csharp title="backend/Program.cs - Npgsql Connection Pool Defaults"
csb.MaxPoolSize = 75;
csb.MinPoolSize = 10;
csb.ConnectionLifetime = 300;
csb.Timeout = 15;
csb.CommandTimeout = 30;
```

### Key Database Indexes
* Composite B-Tree index on `(Status, AssignedDepartmentId, Deadline)` for high-frequency task board and dashboard filtering.
* B-Tree indexes on `CreatedAt` and `DmsWaybillNo` for chronological sorting and inbound DMS webhook correlation.

