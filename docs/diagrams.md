# NetWatch — DSI Diagrams

These diagrams describe the **DSI (Information System Development)** scope. The included RSI monitoring agent is shown separately; external networking remains outside DSI.

## 1. Use Case Diagram (DSI)

```mermaid
flowchart LR
    Admin((Admin))
    Tech((IT Technician))
    Emp((Employee))

    subgraph NetWatch_DSI[NetWatch - DSI System]
        UC1([Login])
        UC2([Manage Users & Roles])
        UC3([Manage Devices/Assets])
        UC4([View Monitoring Logs & Alerts])
        UC5([Create Incident Ticket])
        UC6([Assign/Update Ticket])
        UC7([Record Maintenance])
        UC8([View Dashboard])
        UC9([Generate/Export Reports])
        UC10([Track Own Tickets])
    end

    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC6
    Admin --> UC8
    Admin --> UC9

    Tech --> UC1
    Tech --> UC4
    Tech --> UC6
    Tech --> UC7
    Tech --> UC8

    Emp --> UC1
    Emp --> UC5
    Emp --> UC10
```

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ INCIDENT : reports
    USER ||--o{ INCIDENT : assigned_to
    USER ||--o{ MAINTENANCE : performs

    DEVICE ||--o{ MONITORING_LOG : has
    DEVICE ||--o{ ALERT : triggers
    DEVICE ||--o{ INCIDENT : related_to
    DEVICE ||--o{ MAINTENANCE : receives

    USER {
        int id PK
        string name
        string email
        string password_hash
        string role
        boolean is_active
        datetime created_at
    }

    DEVICE {
        int id PK
        string name
        string type
        string ip_address
        string mac_address
        string location
        string owner
        string status
        date warranty_end
        datetime created_at
    }

    MONITORING_LOG {
        int id PK
        int device_id FK
        datetime checked_at
        string status
        float latency_ms
        string details
    }

    ALERT {
        int id PK
        int device_id FK
        string type
        string severity
        string details
        datetime created_at
        datetime acknowledged_at
    }

    INCIDENT {
        int id PK
        int reporter_id FK
        int assignee_id FK
        int device_id FK
        string title
        string description
        string priority
        string status
        datetime created_at
        datetime resolved_at
    }

    MAINTENANCE {
        int id PK
        int device_id FK
        int technician_id FK
        date maintenance_date
        string action
        string notes
    }
```

## 3. Incident Workflow (DSI)

```mermaid
stateDiagram-v2
    [*] --> Open: Employee/Admin creates ticket
    Open --> InProgress: Technician assigned
    InProgress --> Resolved: Fix applied
    Resolved --> Closed: Admin/Technician confirms
    InProgress --> Open: Reassign / needs info
    Resolved --> InProgress: Issue reoccurs
    Closed --> [*]
```

## 4. DSI / Monitoring Boundary

```mermaid
flowchart TB
    subgraph RSIMonitoring[Included RSI Monitoring Agent]
        N1[Ping/Port/HTTP Checks]
        N2[Target Discovery]
    end

    subgraph DSIMyScope[DSI Component - My Scope]
        D1[Monitoring Logs API/Storage]
        D2[Alerts & Dashboard]
        D3[Assets/Incidents/Maintenance]
        D4[Reports & RBAC]
    end

    N1 -->|MonitoringLog / Alert payload| D1
    N2 -->|GET /api/monitoring/targets| D1
    D1 --> D2
    D2 --> D3
    D3 --> D4
```
