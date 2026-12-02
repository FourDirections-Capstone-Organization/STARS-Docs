# External System Integrations

STARS interoperates with three external platforms over HTTPS using machine-to-machine (M2M) contracts and centralized Single Sign-On.

---

## 1. Delivery Management System (DMS)

Implemented in `backend/Modules/DmsIntegration/` and `backend/Controllers/DmsIntegrationController.cs`.

### Outbound Delivery Dispatch
* STARS dispatches delivery orders to DMS over HTTPS and stores the returned waybill identifier (`WB-YYYY-XXXXXX`, indexed in PostgreSQL via `DmsWaybillNo`).
* Supports paired driver visibility, employee ID mapping, and delivery performance tracking.

### Inbound Status Webhook
* **Endpoint:** `POST /api/integration/dms/status`
* Processes courier lifecycle updates, driver assignments, recipient sign-off details, and delivery timestamps while maintaining synchronous `200 OK` webhook contract compliance.
* **Automated Failure Follow-Up:** When DMS reports `FailedDelivery` or `FailedPickup`, STARS automatically generates a deduplicated coordinator follow-up task.
* **Cancellation Synchronization:** Inbound cancellation events preserve task FSM integrity, append cancellation audit remarks, and notify department coordinators.
* **Proof of Delivery (POD):** Retrieves and streams scanned or photographed POD files securely to authorized users.

---

## 2. Financial Operations Management System (FOMS)

Implemented in `backend/Modules/FomsIntegration/`, `backend/Controllers/FomsIntegrationController.cs`, and `backend/Controllers/FomsExportController.cs`.

* **Accounts Receivable Ledger Sync:** Synchronizes client ledger entries, invoice amounts, billing dates, due dates, and payment states.
* **Physical Invoice Endorsement:** Converts incoming physical invoice endorsements into tracked collection tasks assigned to designated account coordinators.
* **Liquidation Corrections:** Supports submission, verification, and audit logging for cash and voucher liquidation adjustments.
* **Aging Analytics:** Surfaces overdue balances and 30/60/90+ day aging brackets in financial dashboards.

---

## 3. Speedex Central Single Sign-On (SSO)

Implemented across `backend/Modules/AuthenticationAndCredentials/` and the frontend auth bootstrapper.

* **Multi-System Provisioning:** User accounts carry system-scoped access grants (`AllowedSystems`) governing entry across STARS, DMS, and FOMS.
* **Inbound Auth Handshake:** `bootstrapIncomingAuth` exchanges incoming portal SSO tokens for active STARS session credentials during cross-system navigation.
* **Session Synchronization & Revocation:** `AuthSyncWatcher` synchronizes login and logout events across browser tabs, while backend revocation immediately invalidates active refresh tokens.
