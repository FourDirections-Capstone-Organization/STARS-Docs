---
title: "External System Integrations"
description: "STARS technical documentation — External System Integrations"
---

STARS exchanges operational data with **DMS**, **FOMS**, and **Speedex Central SSO** over HTTPS using machine-to-machine (M2M) endpoints and unified identity claims.

```mermaid
flowchart LR
    STARS["STARS Backend API"]
    DMS["DMS\nDelivery Management"]
    FOMS["FOMS\nFinancial Operations"]
    SSO["Speedex Central SSO"]

    STARS <-->|"Dispatch, Waybills, Webhooks & POD"| DMS
    STARS <-->|"Endorsements, AR Sync & Liquidation"| FOMS
    SSO -->|"SSO Token Handshake & Logout"| STARS
```

---

## 1. Delivery Management System (DMS)

Implemented in `backend/Modules/DmsIntegration/` and `backend/Controllers/DmsIntegrationController.cs`.

### STARS-Facing Operational Endpoints
| Method | Route | Purpose |
| :--- | :--- | :--- |
| `GET` / `PUT` | `/api/dms-integration/tasks/{taskId}/delivery-details` | Reads or updates delivery order metadata linked to a task (`TaskDeliveryDetail`). |
| `GET` | `/api/dms-integration/deliveries`, `/api/dms-integration/pending-orders` | Lists active deliveries and pending dispatch orders. |
| `POST` | `/api/dms-integration/tasks/{taskId}/resend` / `sync` | Re-dispatches an outbound order or forces a status resynchronization with DMS. |
| `GET` | `/api/dms-integration/tasks/{taskId}/pod`, `pod/download` | Retrieves Proof of Delivery metadata and streams the verified POD file. |

### Inbound M2M Webhook & Dispatch Contracts
| Method | Route | Behavior |
| :--- | :--- | :--- |
| `POST` | `/api/integration/dms/dispatch` | Initiates outbound delivery dispatch and persists the generated waybill (`WB-YYYY-XXXXXX`). |
| `POST` | `/api/integration/dms/status` | Processes live courier status transitions, driver pairings, recipient sign-off, and timestamps with synchronous `200 OK` compliance. |
| `POST` | `/api/integration/dms/failure-followup` | Handles `FailedDelivery` / `FailedPickup` events by creating deduplicated coordinator follow-up tasks. |
| `POST` | `/api/integration/dms/redelivery-request` / `redelivery-decision` | Manages redelivery scheduling requests and coordinator approvals. |
| `POST` | `/api/integration/dms/cancellation` | Synchronizes order cancellations while preserving task FSM integrity and appending audit remarks. |
| `POST` | `/api/integration/dms/performance-batch` | Ingests batched driver delivery performance records (`DmsDeliveryPerformance`). |
| `GET` | `/api/integration/dms/performance-summary` | Exposes aggregated delivery performance metrics. |

---

## 2. Financial Operations Management System (FOMS)

Implemented in `backend/Modules/FomsIntegration/`, `backend/Controllers/FomsIntegrationController.cs`, and `backend/Controllers/FomsExportController.cs`.

### STARS-Facing Financial Workflow Endpoints
| Method | Route | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/foms-integration/endorsements`, `tasks/{taskId}/endorsement-details` | Retrieves physical invoice endorsement records linked to STARS tasks. |
| `PUT` | `/api/foms-integration/tasks/{taskId}/sign-endorsement` | Records coordinator sign-off on physical invoice endorsements. |
| `POST` | `/api/foms-integration/tasks/link-endorsement`, `tasks/{taskId}/resend` | Links an invoice endorsement to a task or retries outbound sync. |
| `GET` | `/api/foms-integration/collection-alerts`, `/api/foms-integration/clients` | Surfaces overdue accounts receivable alerts and synchronized client accounts. |
| `PUT` | `/api/foms-integration/clients/{clientAccountId}/assign-coordinator` | Assigns an account coordinator to a FOMS client account. |
| `POST` | `/api/foms-integration/tasks/{taskId}/collection-outcome` | Records collection follow-up results for overdue invoices. |
| `GET` / `POST` | `/api/foms-integration/liquidation-tasks/{taskId}`, `submit-correction`, `callback`, `retry` | Manages cash and voucher liquidation correction workflows and callback retries. |
| `POST` | `/api/foms/export` | Generates financial reconciliation exports (`FomsExportController.cs`). |

### Inbound M2M Webhook Contracts
| Method | Route | Behavior |
| :--- | :--- | :--- |
| `POST` | `/api/integration/foms/endorsement-request` | Creates a tracked STARS collection task from an incoming physical invoice endorsement. |
| `POST` | `/api/integration/foms/payment-status` | Updates client invoice payment states (`FomsClientFinancialStatus`). |
| `POST` | `/api/integration/foms/overdue-alert` | Triggers overdue aging alerts (30/60/90+ days) for assigned coordinators. |
| `POST` | `/api/integration/foms/client-sync`, `client-sync/batch` | Synchronizes single or batched client master records (`FomsClientAccount`). |
| `POST` | `/api/integration/foms/liquidation-correction` | Spawns liquidation correction tasks in STARS (`TaskFomsLiquidationDetail`). |
| `GET` | `/api/integration/foms/dashboard-summary` | Returns consolidated financial summary metrics. |
| `GET` | `/api/integration/check-user-exists` | Cross-system user existence lookup for unified provisioning. |

---

## 3. Speedex Central Single Sign-On (SSO)

* **Unified Portal & Login:** Hosted at [https://speedex-system.vercel.app/](https://speedex-system.vercel.app/) ([`Hermione-Benitez/Capstone-Frontend-Integration`](https://github.com/Hermione-Benitez/Capstone-Frontend-Integration)).
* **Multi-System Access Control:** Accounts carry `AllowedSystems` claims controlling access across STARS, DMS, and FOMS.
* **Inbound Auth Handshake:** `bootstrapIncomingAuth` exchanges portal SSO tokens for STARS JWT credentials on cross-system navigation.
* **Cross-Tab & Logout Synchronization:** `AuthSyncWatcher` propagates sign-out events across browser tabs, while `frontend/src/main.tsx` redirects terminated or timed-out sessions back to Speedex Central SSO (`?action=logout&reason=...&system=stars`).

