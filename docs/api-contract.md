# NetWatch — API Contract (DSI)

Base URL: `http://localhost:3001/api`  
Auth: `Authorization: Bearer <JWT>` for protected endpoints.

## Authentication

### POST `/auth/login`
Request:
```json
{ "email": "admin@netwatch.local", "password": "Admin123!" }
```
Response `200`:
```json
{
  "token": "<jwt>",
  "user": { "id": 1, "name": "Admin", "email": "admin@netwatch.local", "role": "ADMIN" }
}
```

### GET `/auth/me`
Returns the authenticated user from the token.

## Devices / Assets

### GET `/devices`
Roles: ADMIN, TECHNICIAN, EMPLOYEE  
Returns device list.

### POST `/devices`
Role: ADMIN  
Request:
```json
{
  "name": "Core Switch",
  "type": "switch",
  "ip_address": "192.168.1.10",
  "mac_address": "AA:BB:CC:DD:EE:FF",
  "location": "Server Room",
  "owner_name": "IT",
  "status": "UNKNOWN"
}
```

### PUT `/devices/:id`
Role: ADMIN  
Updates provided device fields.

## Incidents

### GET `/incidents`
Roles: ADMIN, TECHNICIAN see all; EMPLOYEE sees own tickets.

### POST `/incidents`
Roles: any authenticated user  
Request:
```json
{
  "device_id": 1,
  "title": "Switch unreachable",
  "description": "No response from core switch",
  "priority": "HIGH"
}
```

### PATCH `/incidents/:id`
Roles: ADMIN, TECHNICIAN  
Request (any subset):
```json
{ "assignee_id": 2, "status": "IN_PROGRESS", "priority": "HIGH" }
```

## Monitoring Interface (Networking -> DSI)

> Networking component is external (not DSI-owned). It pushes monitoring results to DSI.

### GET `/monitoring/targets`
Headers (when configured): `x-service-token: <MONITORING_SERVICE_TOKEN>`
Returns active device targets with IP addresses for the external monitoring agent.

Request: none

Response `200`: array of device objects:
```json
[
  { "id": 1, "name": "Core Router", "type": "router", "ip_address": "192.168.1.1", "status": "UNKNOWN" }
]
```

### POST `/monitoring/logs`
Headers (when configured): `x-service-token: <MONITORING_SERVICE_TOKEN>`

Request:
```json
{
  "device_id": 1,
  "checked_at": "2026-12-04T10:00:00Z",
  "status": "DOWN",
  "latency_ms": null,
  "details": "Timeout after 3 attempts"
}
```
Response `201`: stored monitoring log.

### GET `/monitoring/logs?device_id=1`
Roles: authenticated users. Returns recent logs.

### GET `/monitoring/alerts`
Roles: authenticated users. Returns recent alerts.

## Errors

Standard error shape:
```json
{ "error": "Message", "detail": "Optional detail" }
```

Common statuses: `400` validation, `401` unauthenticated, `403` forbidden, `404` not found, `500` server error.

## Users (Admin)

### GET /users
Returns users (no password hashes).

### POST /users
Request:
`json
{ "name": "New Tech", "email": "tech2@netwatch.local", "password": "TempPass123!", "role": "TECHNICIAN" }
`

## Maintenance

### GET /maintenance?device_id=1
List maintenance records (optionally by device).

### POST /maintenance
Roles: ADMIN, TECHNICIAN
`json
{ "device_id": 1, "maintenance_date": "2026-12-04", "action": "Replaced patch cable", "notes": "Port 3" }
`

## Reports

### GET /reports/summary
Roles: ADMIN, TECHNICIAN
Returns device/incident/alert counts for dashboard use.

## Incident Comments

### GET /incidents/:id/comments
Returns comments for an incident.

### POST /incidents/:id/comments
Request:
```json
{ "comment": "Checked the switch, reboot required." }
```

## Alerts

### PATCH /monitoring/alerts/:id/ack
Roles: ADMIN, TECHNICIAN. Marks alert as acknowledged.

## Users

### PATCH /users/:id
Role: ADMIN. Request (any subset):
```json
{ "role": "TECHNICIAN", "is_active": true, "name": "New Name" }
```

## Devices

### DELETE /devices/:id
Role: ADMIN. Deletes a device (cascades logs/alerts/maintenance).

## Reports (CSV)

### GET /reports/incidents.csv
Role: ADMIN/TECHNICIAN. Downloads incidents CSV report.

### GET /reports/devices.csv
Role: ADMIN/TECHNICIAN. Downloads devices CSV report.
