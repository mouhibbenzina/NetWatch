# NetWatch Backend (DSI)

This is the **DSI** backend scaffold for NetWatch. It exposes REST APIs for authentication, device/asset inventory, incidents, and monitoring data storage.

> Networking checks (ping/SNMP/port scanning) are **not** implemented here. The networking component (external) should POST monitoring results to the monitoring ingest endpoint.

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Requires a PostgreSQL database initialized with `../database/schema.sql`.

## API (initial scaffold)

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Authenticated | Current user from token |
| GET | `/api/devices` | Authenticated | List devices/assets |
| POST | `/api/devices` | Admin | Create device/asset |
| GET | `/api/devices/:id` | Authenticated | Get device details |
| PUT | `/api/devices/:id` | Admin | Update device/asset |
| GET | `/api/incidents` | Authenticated | List incidents (employees see own) |
| POST | `/api/incidents` | Authenticated | Create incident ticket |
| PATCH | `/api/incidents/:id` | Admin/Technician | Assign/update incident |
| POST | `/api/monitoring/logs` | External (networking) | Ingest monitoring log |
| GET | `/api/monitoring/logs` | Authenticated | List monitoring logs |
| GET | `/api/monitoring/alerts` | Authenticated | List alerts |
| GET | `/api/users` | Admin | List users |
| POST | `/api/users` | Admin | Create user |
| GET | `/api/maintenance` | Authenticated | List maintenance records |
| POST | `/api/maintenance` | Admin/Technician | Create maintenance record |
| GET | `/api/reports/summary` | Admin/Technician | Dashboard/report summary |
| GET | `/api/health` | Public | Health check |

## Notes

- Protect `POST /api/monitoring/logs` with a service token/shared secret before production use.
- Passwords must be stored as bcrypt hashes in `users.password_hash`.
- This scaffold is the DSI foundation; extend with validation, pagination, reports, and tests.
