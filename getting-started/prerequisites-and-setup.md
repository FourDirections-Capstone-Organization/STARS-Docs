# Installation & Local Setup

STARS can be run either as a containerized stack using **Docker Compose** (recommended for evaluation and full-stack development) or directly on the host machine using the **.NET 9 SDK** and **Node.js 20+**.

---

## Prerequisites

* **Docker Desktop** (Engine 24+, Compose v2+) with at least **8 GB RAM** allocated.
* *(Optional for bare-metal development)*:
  * [.NET 9 SDK](https://dotnet.microsoft.com/download) (`net9.0`)
  * [Node.js 20+ LTS](https://nodejs.org/) with `npm`
  * PostgreSQL 16

---

## Option 1: Docker Compose Quickstart

The root `docker-compose.yml` orchestrates four services: `db` (PostgreSQL 16), `backend` (ASP.NET Core 9), `frontend` (React SPA via Nginx), and `pgadmin`.

{% code title="PowerShell — Clone and Start Stack" %}
```powershell
git clone https://github.com/FourDirections-Capstone-Organization/STARS.git
cd STARS

# Create your local environment file from the template
Copy-Item .env.example .env

# Build and start all services in detached mode
docker compose up -d

# Verify container health
docker compose ps
```
{% endcode %}

To inspect service logs:

{% code title="PowerShell — Stream Logs" %}
```powershell
docker compose logs -f backend
docker compose logs -f frontend
```
{% endcode %}

---

## Option 2: Bare-Metal Development

### 1. Start the Backend API

{% code title="PowerShell — Run ASP.NET Core 9 API" %}
```powershell
cd backend
dotnet restore
dotnet run --project Backend.csproj
```
{% endcode %}

### 2. Start the Frontend SPA

{% code title="PowerShell — Run Vite Dev Server" %}
```powershell
cd frontend
npm install
npm run dev
```
{% endcode %}

---

## Local Port Map

| Service | Local URL | Container Mapping | Purpose |
| :--- | :--- | :--- | :--- |
| **STARS Web App** | `http://localhost` | `80:80` | React 18 SPA served via Nginx |
| **STARS API & Scalar Docs** | `http://localhost:5100/scalar/v1` | `5100:8080` | ASP.NET Core 9 Web API & OpenAPI explorer |
| **PostgreSQL 16** | `localhost:5433` | `5433:5432` | Relational database (`backend_db`) |
| **pgAdmin 4** | `http://localhost:5050` | `5050:80` | Database administration interface |

{% hint style="info" %}
Host port `5433` is mapped to container port `5432` in `docker-compose.yml` to prevent conflicts with any PostgreSQL instance already running locally on port `5432`. Inside the Docker network, `backend` connects to `db:5432`.
{% endhint %}

---

## Default Development Accounts

Seeded accounts are provisioned automatically on initial startup for role-based verification (see `DEFAULT_MANAGER.md` in the repository root for complete details):

| Role | Email | Default Password | Primary Scope |
| :--- | :--- | :--- | :--- |
| **System Manager** | `manager@stars.com` | `Manager@2024!Temp` | Full administrative control, user provisioning, global KPIs |
| **Coordinator (CS)** | `coordinator1@stars.com` | `Test@2024!Pass` | Customer service dispatch, task allocation, review approvals |
| **Coordinator (Dispatch)** | `coordinator2@stars.com` | `Test@2024!Pass` | Operational dispatch, driver pairing, delivery monitoring |
| **Dispatcher** | `dispatcher1@stars.com` | `Test@2024!Pass` | Route dispatching and courier task management |
| **Encoder** | `encoder1@stars.com` | `Test@2024!Pass` | Waybill data entry and consignment encoding |
| **Courier** | `courier1@stars.com` | `Test@2024!Pass` | Parcel deliveries, recipient sign-off, POD submission |

{% hint style="warning" %}
Never retain default credentials in production environments. Rotate all seeded account passwords and environment secrets prior to public deployment.
{% endhint %}
