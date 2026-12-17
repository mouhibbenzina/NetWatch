# NetWatch — Test Plan (DSI)

## 1. Objective
Validate the DSI modules: authentication/RBAC, device inventory, incident workflow, monitoring data ingestion/display interface, basic dashboard/report behaviors, and the included RSI monitoring agent.

## 2. Scope

### In Scope (DSI)
- API endpoints and role enforcement.
- Database CRUD and constraints.
- Frontend pages: login, devices list, incidents list, dashboard rendering.
- Monitoring log ingestion contract (interface from networking).
- Included RSI monitoring agent: target discovery through the DSI service-token endpoint and monitoring unit tests.

### Out of Scope (External runtime)
- Real network infrastructure availability and device configuration.
- SNMP checks (not part of the included agent defaults).

## 3. Test Environment
- Backend: Node.js + Express (`backend/`)
- DB: PostgreSQL with `database/schema.sql`
- Frontend: React + Vite (`frontend/`)
- Test data: seeded users/devices/incidents

## 4. Test Cases

| ID | Area | Scenario | Steps | Expected Result |
|---|---|---|---|---|
| AUTH-01 | Auth | Login with valid credentials | POST `/api/auth/login` with valid user | 200, JWT + user returned |
| AUTH-02 | Auth | Login with invalid password | POST `/api/auth/login` wrong password | 401 error |
| AUTH-03 | RBAC | Employee creates device | POST `/api/devices` as EMPLOYEE | 403 forbidden |
| DEV-01 | Devices | Admin creates device | POST `/api/devices` as ADMIN | 201, device stored |
| DEV-02 | Devices | List devices | GET `/api/devices` with token | 200, array returned |
| DEV-03 | Devices | Duplicate IP rejected | Create two devices same IP | DB/API error, no duplicate |
| INC-01 | Incidents | Employee creates ticket | POST `/api/incidents` as EMPLOYEE | 201, status OPEN |
| INC-02 | Incidents | Technician updates status | PATCH `/api/incidents/:id` to IN_PROGRESS | 200, status updated |
| INC-03 | Incidents | Employee sees only own tickets | GET `/api/incidents` as EMPLOYEE | Only own tickets |
| MON-01 | Monitoring | Networking posts log | POST `/api/monitoring/logs` valid payload | 201, log stored |
| MON-02 | Monitoring | Invalid payload rejected | POST log missing device_id/status | 400 error |
| MON-03 | Monitoring | Device status reflects latest log | Post DOWN log then GET device | Device status DOWN |
| RSI-01 | RSI | Target discovery without token | GET `/api/monitoring/targets` without service token | 401 when token configured |
| RSI-02 | RSI | Target discovery with token | GET `/api/monitoring/targets` with service token | 200, device targets with IPs |
| RSI-03 | RSI | Ingest agent unit tests | `npm test` in `monitoring/` | 12+ tests pass (checks, target discovery, ingest) |
| UI-01 | Frontend | Login page works | Submit valid credentials | Token stored, success message |
| UI-02 | Frontend | Devices page loads | Open `/devices` with valid token | Table renders or empty state |
| UI-03 | Frontend | Incidents page loads | Open `/incidents` with valid token | Table renders or empty state |

## 5. Sample Seed Data (for manual tests)

```sql
-- password hash should be bcrypt for "Admin123!"
INSERT INTO users (name, email, password_hash, role)
VALUES ('Admin', 'admin@netwatch.local', '<bcrypt-hash>', 'ADMIN');
```

## 6. Exit Criteria
- All critical DSI test cases pass (AUTH, RBAC, DEV, INC, MON-01..03).
- RSI monitoring agent target-discovery and ingest tests pass.
- No blocker defects in DSI scope.
- Known networking dependencies documented as external.
