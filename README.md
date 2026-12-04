# NetWatch

**NetWatch** is an integrated network monitoring and IT service information system. It centralizes network device monitoring, IT asset inventory, and incident/ticket management into one web platform for organizations such as universities, labs, and small-to-medium businesses.

## Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
- [System Architecture](#system-architecture)
- [Application Logic & Usage Flow](#application-logic--usage-flow)
- [User Roles](#user-roles)
- [Main Data Entities](#main-data-entities)
- [Suggested Tech Stack](#suggested-tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Security Considerations](#security-considerations)
- [License](#license)

## Overview

Many organizations track network infrastructure in spreadsheets and handle IT incidents informally. This leads to poor visibility, slow troubleshooting, missing asset history, and weak accountability.

**NetWatch** solves this by providing:

- **Network visibility**: monitor device availability, latency, and status.
- **Information management**: maintain a structured inventory of IT assets and maintenance history.
- **Operational workflow**: manage incidents from report to resolution with clear ownership and status tracking.

## Core Features

| Module | Capabilities |
|---|---|
| **Authentication & RBAC** | Secure login, role-based access for Admin, Technician, and Employee users. |
| **Network Monitoring** | Register network devices, run periodic ping/port checks, track uptime/latency, raise alerts on failures. |
| **IT Asset Inventory** | Store asset details (IP/MAC, location, owner, warranty), search/filter assets, record maintenance history. |
| **Incident Management** | Create tickets, assign technicians, set priority/status, track comments and resolution time. |
| **Dashboard & Reports** | View network health, uptime statistics, incident metrics, and export reports (PDF/CSV). |

## System Architecture

```mermaid
flowchart LR
    subgraph Users
        A[Admin]
        T[IT Technician]
        E[Employee]
    end

    subgraph Frontend
        UI[Web Dashboard / UI]
    end

    subgraph Backend
        API[Backend API]
        AUTH[Auth & RBAC Service]
        MON[Monitoring Scheduler]
        NOTIF[Notification Service]
    end

    subgraph Data
        DB[(Database)]
    end

    subgraph Network
        D1[Router]
        D2[Switch]
        D3[Server]
        D4[Printer / PC / AP]
    end

    A --> UI
    T --> UI
    E --> UI
    UI --> API
    API --> AUTH
    API --> DB
    API --> MON
    MON --> DB
    MON --> D1
    MON --> D2
    MON --> D3
    MON --> D4
    MON --> NOTIF
    NOTIF --> UI
    API --> NOTIF
```

## Application Logic & Usage Flow

### 1. Setup & Configuration
1. An **Admin** creates user accounts and assigns roles.
2. The Admin registers network devices and IT assets (name, type, IP/MAC, location, owner, warranty).
3. Monitoring rules are configured (check interval, timeout, alert thresholds).

### 2. Network Monitoring Cycle
1. The **Monitoring Scheduler** periodically checks registered devices (e.g., ping or TCP port check).
2. Each check produces a monitoring log: timestamp, status (Up/Down), latency, and error details if any.
3. If a device becomes unreachable or exceeds thresholds, the system creates an **alert**.
4. The **Notification Service** sends the alert to the dashboard and optionally by email.
5. Admins/Technicians review the dashboard for current network health and uptime trends.

### 3. Incident Management Workflow
1. An **Employee** (or technician/admin) submits an incident ticket, optionally linked to a device.
2. The ticket includes description, priority, category, and affected asset.
3. An **Admin** or lead technician assigns the ticket to an **IT Technician**.
4. The Technician investigates, updates status (`Open -> In Progress -> Resolved -> Closed`), and adds resolution notes.
5. The system records timestamps for reporting (response time, resolution time).

### 4. Reporting & Decision-Making
1. Admins generate reports on uptime, recurring failures, incident volume, and maintenance history.
2. Reports support operational decisions: asset replacement, maintenance planning, and network improvement.

### Workflow Diagram

```mermaid
sequenceDiagram
    participant Admin
    participant Scheduler
    participant Device
    participant DB as Database
    participant Notif as Notification Service
    participant Tech as Technician
    participant User as Employee

    Admin->>DB: Register device & monitoring rules
    loop Every check interval
        Scheduler->>Device: Ping / Port check
        Device-->>Scheduler: Response / Timeout
        Scheduler->>DB: Store monitoring log
        alt Device Down / Threshold Breach
            Scheduler->>Notif: Create alert
            Notif->>Tech: Notify on dashboard/email
            Tech->>DB: Create/update incident ticket
            Tech->>DB: Resolve ticket & add notes
        end
    end
    User->>DB: Submit incident ticket
    Admin->>DB: Assign ticket to Technician
    Tech->>DB: Update status & resolution
```

## User Roles

| Role | Responsibilities | Typical Permissions |
|---|---|---|
| **Admin** | System configuration, user management, asset registration, oversight | Full access: users, devices, reports, settings |
| **IT Technician** | Monitor alerts, handle incidents, perform maintenance | Manage incidents, update device/maintenance records, view reports |
| **Employee/User** | Report issues, track own tickets | Create tickets, view own ticket status, read allowed asset info |

## Main Data Entities

| Entity | Key Fields | Purpose |
|---|---|---|
| **User** | id, name, email, role, password_hash | Authentication and authorization |
| **Device** | id, name, type, ip_address, mac_address, location, status | Network/IT asset inventory |
| **MonitoringLog** | id, device_id, checked_at, status, latency_ms, details | Historical monitoring data |
| **Incident** | id, reporter_id, assignee_id, device_id, priority, status, description | Ticket lifecycle tracking |
| **Maintenance** | id, device_id, technician_id, date, action, notes | Asset maintenance history |
| **Alert** | id, device_id, type, severity, created_at, acknowledged_at | Failure/threshold notifications |

## Suggested Tech Stack

> The stack below is a recommended starting point; adapt it to your course requirements.

| Layer | Recommendation |
|---|---|
| **Frontend** | React or Vue + Tailwind/Bootstrap |
| **Backend** | Node.js (Express) / Django / Laravel |
| **Database** | PostgreSQL or MySQL |
| **Monitoring** | Ping/TCP checks; optional SNMP for advanced metrics |
| **Scheduling** | Cron jobs / worker queue |
| **Authentication** | JWT or secure session auth with RBAC |
| **Deployment** | Docker + local server or cloud VM |

## Getting Started

### Prerequisites

Before using or developing this project, ensure you have:

- **Git** installed for version control.
- A chosen runtime (e.g., **Node.js 20+** or **Python 3.11+**) depending on the selected backend.
- A database server (**PostgreSQL** or **MySQL**).
- Access to a test network or sample devices/IPs for monitoring checks.
- Basic understanding of networking concepts: IP addressing, ping/ICMP, ports, and device roles.

### Initial Setup

```bash
# Clone the repository
git clone https://github.com/mouhibbenzina/NetWatch.git
cd NetWatch

# Create environment configuration
cp .env.example .env   # create this file when implementation starts

# Install dependencies and run (depends on chosen stack)
# npm install && npm run dev
# or
# pip install -r requirements.txt && python manage.py runserver
```

> **Note:** This repository is initialized as the project foundation. Implementation modules should follow the architecture and workflow described above.

### Docker (Dev)

```bash
docker compose up --build
```

Services:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api/health
- PostgreSQL: localhost:5432 (db: `netwatch`, user/pass: `postgres`)

## Project Structure

A recommended structure as development progresses:

```text
NetWatch/
├── README.md
├── LICENSE
├── .gitignore
├── docs/                  # SRS, UML, ERD, test plan
├── frontend/              # UI application
├── backend/               # API, auth, business logic
│   ├── src/
│   ├── tests/
│   └── .env.example
├── monitoring/            # Scheduler/check workers (can be part of backend)
└── docker/                # Deployment configs
```

## Security Considerations

- **Authentication**: hash passwords (bcrypt/argon2), never store plain text.
- **Authorization**: enforce RBAC on every API endpoint.
- **Input validation**: validate and sanitize all user inputs.
- **Secrets management**: keep credentials in `.env`, never commit secrets.
- **Network safety**: restrict monitoring permissions to authorized internal ranges.
- **Auditability**: log critical actions (login, device changes, ticket updates).
- **Transport security**: use HTTPS/TLS in deployment.

## Testing (DSI)

- Test plan: `docs/test-plan.md`
- Delivery checklist: `docs/delivery-checklist.md`
- Backend smoke test (with backend running):

```bash
cd backend
npm run smoke
```

## License

This project is distributed under a **Proprietary / All Rights Reserved** license. See the [LICENSE](./LICENSE) file for details.
