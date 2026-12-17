# NetWatch — Software Requirements Specification (SRS)

## 1. Project Context

**Project:** NetWatch — Integrated Network Monitoring & IT Service Information System  
**Domain split:**
- **DSI (my scope):** information system design and development (data model, backend, frontend, workflows, reports, documentation).
- **RSI (included in this repository):** ping/port/HTTP monitoring checks, target discovery, scheduling, and agent runtime/config. It integrates with DSI through an agreed interface.

This SRS defines the **DSI scope**. The included RSI monitoring agent consumes the DSI interface and supplies monitoring results.

## 2. Problem Statement

Organizations often track IT assets in spreadsheets and manage incidents informally. This causes poor visibility of device status, missing maintenance history, slow incident resolution, and weak reporting.

NetWatch (DSI part) provides a centralized information system to manage users, assets, incidents, and monitoring records produced by the networking component.

## 3. Objectives (DSI Scope)

- Centralize IT asset and device inventory data.
- Provide role-based access for Admin, Technician, and Employee.
- Manage incident tickets from creation to closure.
- Store and display monitoring logs/alerts received from the networking component.
- Provide dashboards and reports for operational decisions.

## 4. Stakeholders & Actors

| Actor | Description |
|---|---|
| **Admin** | Manages users, roles, devices/assets, and system configuration. |
| **IT Technician** | Handles incidents, updates maintenance records, reviews alerts/logs. |
| **Employee/User** | Reports incidents and tracks own tickets. |
| **RSI Monitoring Agent (included)** | Runs ping/port/HTTP checks, discovers targets, and submits results through the DSI service-token interface. |

## 5. Scope

### 5.1 In Scope (DSI)
- User authentication and role-based authorization (RBAC).
- Device/asset inventory CRUD.
- Incident/ticket CRUD and workflow management.
- Maintenance history management.
- Storage and display of monitoring logs and alerts.
- Dashboard and report generation (PDF/CSV export).
- Audit trail for important actions.
- Technical and user documentation.
- Included RSI monitoring agent (target discovery, ping/port/HTTP checks, scheduling, ingest).

### 5.2 Out of Scope (External runtime)
- Real network infrastructure availability and device configuration.
- Network device credentials, firewall/VLAN/network configuration.
- SNMP checks (not part of the included agent defaults).
- Guaranteeing network reachability or network-level delivery.

## 6. Functional Requirements

### FR-1 Authentication & RBAC
- FR-1.1: The system shall allow users to log in with email/username and password.
- FR-1.2: The system shall restrict actions based on role (Admin, Technician, Employee).
- FR-1.3: The system shall allow Admin to create, update, disable users and assign roles.

### FR-2 Asset / Device Inventory
- FR-2.1: The system shall allow Admin to create, view, update, and delete device/asset records.
- FR-2.2: A device/asset record shall include: name, type, IP address, MAC address, location, owner, status, warranty/purchase info.
- FR-2.3: The system shall allow searching and filtering assets by type, location, status, and owner.

### FR-3 Monitoring Data (Consumed from Networking)
- FR-3.1: The system shall store monitoring logs received from the networking module.
- FR-3.2: A monitoring log shall include: device_id, checked_at, status, latency_ms, details.
- FR-3.3: The system shall display latest device status and monitoring history.
- FR-3.4: The system shall store and display alerts received/generated from monitoring results.

### FR-4 Incident Management
- FR-4.1: The system shall allow authorized users to create incident tickets.
- FR-4.2: A ticket shall include: reporter, assigned technician, related device, priority, status, description, timestamps.
- FR-4.3: The system shall support ticket statuses: `Open`, `In Progress`, `Resolved`, `Closed`.
- FR-4.4: The system shall allow Admin/Technician to assign and update tickets.
- FR-4.5: The system shall keep ticket comments/notes and resolution details.

### FR-5 Maintenance History
- FR-5.1: The system shall allow technicians to record maintenance actions for an asset.
- FR-5.2: The system shall display maintenance history per asset.

### FR-6 Dashboard & Reports
- FR-6.1: The system shall display a dashboard with device status summary, recent alerts, and ticket statistics.
- FR-6.2: The system shall generate reports for uptime, incidents, and maintenance by period.
- FR-6.3: The system shall allow export of reports to PDF/CSV.

## 7. Non-Functional Requirements

- **Security:** Password hashing, RBAC enforcement, input validation, secret management via environment variables.
- **Reliability:** Monitoring/log records must be persisted consistently; no data loss on normal failures.
- **Usability:** Simple web UI with clear status indicators and role-appropriate navigation.
- **Maintainability:** Modular code structure, clear API contracts, documented schema.
- **Portability:** Runs on a local server or VM; Docker support planned.
- **Performance:** Dashboard and common queries should respond within acceptable time for small/medium organization scale.

## 8. External Interface Contract (DSI <-> Networking)

The monitoring provider (the included RSI agent or an external networking module) provides data to DSI using an agreed format.

### MonitoringLog payload
```json
{
  "device_id": 1,
  "checked_at": "2026-12-04T10:00:00Z",
  "status": "UP",
  "latency_ms": 12.4,
  "details": "Ping successful"
}
```

### Alert payload
```json
{
  "device_id": 1,
  "type": "DEVICE_DOWN",
  "severity": "HIGH",
  "created_at": "2026-12-04T10:01:00Z",
  "details": "No response after 3 checks"
}
```

DSI is responsible for validating, storing, displaying, and linking these records to assets/incidents.

## 9. Assumptions & Constraints

- The monitoring provider provides accurate device identifiers and monitoring results.
- Initial deployment targets a small/medium organization.
- DSI implementation will use mock/sample monitoring data until networking integration is available.
- Project timeline follows 3rd-year academic constraints.

## 10. Deliverables (DSI)

- SRS and design documents (UML, ERD).
- Working web application (DSI modules).
- Test cases and test results.
- User and technical documentation.
- Demo with sample data.
