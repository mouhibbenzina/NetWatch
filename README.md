<p align="center">
  <img src="docs/assets/banner.svg" alt="NetWatch banner" width="100%" />
</p>

<p align="center">
  <b>Monitor infrastructure. Manage IT assets. Resolve incidents faster.</b>
</p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-active-22c55e" />
  <img alt="CI" src="https://img.shields.io/badge/CI-GitHub_Actions-2088FF" />
  <img alt="Scope" src="https://img.shields.io/badge/scope-DSI%20%2B%20Network-3b82f6" />
  <img alt="Backend" src="https://img.shields.io/badge/backend-Node.js%20%2B%20Express-0f766e" />
  <img alt="Frontend" src="https://img.shields.io/badge/frontend-React%20%2B%20Vite-2563eb" />
  <img alt="Database" src="https://img.shields.io/badge/database-PostgreSQL-336791" />
  <img alt="License" src="https://img.shields.io/badge/license-Proprietary-red" />
</p>

---

## What is NetWatch?

**NetWatch** is an integrated **network monitoring and IT service information system** built to give organizations a single source of truth for:

- **Network visibility** — device status, latency, alerts, and monitoring history.
- **IT asset management** — inventory, ownership, location, warranty, and maintenance.
- **Incident operations** — ticket reporting, assignment, tracking, and resolution.
- **Decision support** — dashboards and CSV reports for real operational follow-up.

It is designed as a practical 3rd-year engineering project that combines **Réseau**, **Système d'Information**, and **Développement SI** into one coherent product.

## Why This Project Stands Out

- **Real-world use case**: solves a common problem in universities, labs, and SMEs.
- **Clean system boundary**: the DSI platform owns data, workflows, and UI; network checks are modular (included monitoring agent for RSI work, with an external provider interface available).
- **End-to-end delivery**: specs, diagrams, database, API, frontend, Docker, tests, and delivery checklist.
- **Production-minded DSI**: RBAC, validation, audit-friendly records, CSV exports, and service-token protection for ingestion.

## Core Features

| Module | What it delivers |
|---|---|
| **Auth & RBAC** | JWT login, role-based access (Admin / Technician / Employee). |
| **User Management** | Admin page to create users and enable/disable accounts. |
| **Device/Asset Inventory** | CRUD, search/filter, CSV export, status, owner, location, warranty tracking. |
| **Monitoring Interface** | Ingests logs from the monitoring provider (included RSI agent or external), stores history, updates device state, creates alerts. |
| **Alerts** | Alert list with severity and acknowledgement workflow. |
| **Incident Management** | Ticket creation, assignment, status workflow, comments, resolution tracking, CSV export. |
| **Maintenance** | Maintenance history per device. |
| **Reports** | Dashboard summary + CSV exports (devices/incidents). |
| **Audit Trail** | Audit log table for sensitive DSI actions. |

## Architecture

```mermaid
flowchart LR
    subgraph Users
        A[Admin]
        T[IT Technician]
        E[Employee]
    end

    subgraph Frontend[React Frontend]
        UI[NetWatch DSI Console]
    end

    subgraph Backend[Node.js / Express API]
        API[REST API]
        AUTH[JWT + RBAC]
        REPORTS[Reports / CSV]
    end

    subgraph Data[PostgreSQL]
        DB[(NetWatch DB)]
    end

    subgraph Network[RSI Monitoring Agent - Network Checks]
        MON[Ping / Port / HTTP checks]
    end

    A --> UI
    T --> UI
    E --> UI
    UI --> API
    API --> AUTH
    API --> DB
    API --> REPORTS
    MON -->|GET /api/monitoring/targets + x-service-token| API
    MON -->|POST /api/monitoring/logs + x-service-token| API
```

## Incident Workflow

```mermaid
stateDiagram-v2
    [*] --> Open: Ticket created
    Open --> InProgress: Assigned to technician
    InProgress --> Resolved: Fix applied
    Resolved --> Closed: Verified
    InProgress --> Open: Needs reassignment
    Resolved --> InProgress: Issue reoccurs
    Closed --> [*]
```

## Quick Start (Docker)

The fastest way to run the full DSI stack:

```bash
git clone https://github.com/mouhibbenzina/NetWatch.git
cd NetWatch
docker compose up --build
```

Services:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/api/health
- **Monitoring agent (RSI):** talks to the backend using the DSI monitoring contract
- **PostgreSQL:** localhost:5432 (`netwatch` / `postgres` / `postgres`)

> PostgreSQL initializes automatically with `database/schema.sql` and `database/seed.sql`.

### Default Seed Users (dev)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@netwatch.local` | `Admin123!` |
| Technician | `tech@netwatch.local` | `Admin123!` |
| Employee | `employee@netwatch.local` | `Admin123!` |

## Manual Setup

<details>
<summary>Run backend and frontend locally</summary>

### 1. Database
Create a PostgreSQL database and run:

```bash
psql -d netwatch -f database/schema.sql
psql -d netwatch -f database/seed.sql
psql -d netwatch -f database/migrations/001_updated_at_trigger.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

</details>

## API Preview

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Authenticate user |
| GET | `/api/devices` | Auth | List/filter devices |
| POST | `/api/devices` | Admin | Create device |
| POST | `/api/incidents` | Auth | Create incident ticket |
| PATCH | `/api/incidents/:id` | Admin/Technician | Update/assign/resolve incident |
| POST | `/api/monitoring/logs` | External service | Ingest monitoring result (service token) |
| GET | `/api/monitoring/targets` | External service | List monitoring targets (service token) |
| GET | `/api/reports/summary` | Admin/Technician | Dashboard metrics |
| GET | `/api/reports/incidents.csv` | Admin/Technician | Export incidents CSV |

Full contract: [`docs/api-contract.md`](docs/api-contract.md)

## Project Structure

```text
NetWatch/
├── docs/                  # SRS, diagrams, API contract, test plan, checklist
│   └── assets/            # README banner/assets
├── database/              # schema.sql, seed.sql, migrations/
├── backend/               # Express API (DSI)
│   ├── src/routes/        # auth, users, devices, incidents, maintenance, monitoring, reports
│   └── scripts/           # smoke test
├── frontend/              # React + Vite DSI console
│   └── src/pages/         # Dashboard, Devices, Incidents, Maintenance, Alerts, Login
├── monitoring/            # RSI monitoring agent (ping/port/HTTP checks)
├── docker-compose.yml     # Full local stack
└── README.md
```

## DSI / Networking Boundary (Important)

This repository contains the DSI platform and the included RSI monitoring agent. Responsibilities:

- **DSI (this project side):** data model, API, UI, RBAC, workflows, reports, documentation.
- **RSI (included monitoring agent):** ping/port/HTTP checks, target discovery, scheduling, agent runtime/config.

The external networking module can also use the same DSI integration contract; only the DSI integration surface is owned by DSI.

Integration contract:

```json
GET /api/monitoring/targets
Header: x-service-token: <MONITORING_SERVICE_TOKEN>

POST /api/monitoring/logs
Header: x-service-token: <MONITORING_SERVICE_TOKEN>

{
  "device_id": 1,
  "checked_at": "2026-12-04T10:00:00Z",
  "status": "DOWN",
  "latency_ms": null,
  "details": "Timeout after 3 attempts"
}
```

## Documentation

- [Software Requirements Specification](docs/SRS.md)
- [Diagrams (Use Case / ERD / Workflow)](docs/diagrams.md)
- [API Contract](docs/api-contract.md)
- [Test Plan](docs/test-plan.md)
- [Security Audit (DSI)](docs/security-audit.md)
- [Production Hardening](docs/production-hardening.md)
- [Delivery Checklist](docs/delivery-checklist.md)
- [Monitoring Agent (RSI)](monitoring/README.md)

## Testing

```bash
cd backend
npm run smoke
```

Smoke test covers API health and auth rejection (run with backend active).

## Roadmap

- [ ] Role-aware UI guards and admin user management page
- [ ] Charts for uptime/incident trends
- [ ] PDF report export
- [ ] Automated integration tests (CI)
- [ ] Real-time updates (WebSocket/SSE)
- [ ] Network topology view (when networking module provides topology data)

## Contributing

Contributions, ideas, and feedback are welcome.

1. Fork the repo
2. Create a branch (`git checkout -b feature/your-feature`)
3. Commit your changes
4. Open a Pull Request

If you use this project as inspiration for your own academic/work project, a star is always appreciated.

## License

This project is distributed under a **Proprietary / All Rights Reserved** license. See the [LICENSE](./LICENSE) file for details.
