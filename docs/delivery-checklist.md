# NetWatch — DSI Delivery Checklist

## Scope
- [x] DSI scope defined (networking explicitly out of scope)
- [x] Networking/DSI integration contract defined (`POST /api/monitoring/logs`)

## Documentation
- [x] README with architecture and usage logic
- [x] SRS (`docs/SRS.md`)
- [x] Diagrams (use case, ERD, workflow, boundary) (`docs/diagrams.md`)
- [x] API contract (`docs/api-contract.md`)
- [x] Test plan (`docs/test-plan.md`)

## Database
- [x] Core schema (`database/schema.sql`)
- [x] Seed data (`database/seed.sql`)
- [x] `updated_at` trigger migration (`database/migrations/001_updated_at_trigger.sql`)

## Backend (DSI)
- [x] Auth (JWT) + RBAC
- [x] Users management (admin)
- [x] Devices/assets CRUD
- [x] Incidents + comments workflow
- [x] Maintenance records
- [x] Monitoring logs/alerts storage + alert acknowledgement
- [x] Reports summary + CSV export
- [x] Validation and error handling
- [x] Smoke script (`backend/scripts/smoke.js`)

## Frontend (DSI)
- [x] Login/logout
- [x] Dashboard summary
- [x] Devices list/create
- [x] Incidents list/create
- [x] Maintenance list/create
- [x] Alerts list/acknowledge

## DevOps / Handoff
- [x] Docker Compose (Postgres + backend + frontend)
- [x] `.env.example` for backend
- [x] Git history with incremental commits

## External (Networking team - not DSI)
- [ ] Real ping/SNMP/port checks
- [ ] Network agent deployment and credentials
- [ ] Production monitoring schedule/threshold tuning
