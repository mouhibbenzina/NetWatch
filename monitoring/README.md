# NetWatch Monitoring (RSI)

This is the **RSI/networking** module: a small monitoring agent that checks devices and reports results to the DSI API.

## What it does
- Reads active devices from PostgreSQL (`devices` table, read-only).
- Runs checks per device:
  - **Ping** (ICMP echo via system `ping`) for reachability/latency.
  - **TCP port** check (default by device type, configurable).
  - **HTTP** check for web-managed devices (router/switch/server/access point).
- Computes status (`UP`, `DOWN`, `TIMEOUT`, `ERROR`) and posts results to DSI: `POST /api/monitoring/logs`.
- DSI then stores logs, updates device status, and creates alerts (DSI-owned rule).

## Boundary
- **RSI (this module):** network checks, scheduling, agent runtime/config.
- **DSI (backend/frontend/db):** source of truth, auth/RBAC, workflows, alerts/incidents UI, audit.

Integration contract: `POST /api/monitoring/logs` with `x-service-token`.

## Configuration
Copy `.env.example` to `.env`.

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/netwatch` | Postgres connection (read devices) |
| `NETWATCH_API_BASE` | `http://localhost:3001/api` | DSI API base URL |
| `MONITORING_SERVICE_TOKEN` | empty | Must match backend `MONITORING_SERVICE_TOKEN` |
| `MONITOR_INTERVAL_MS` | `60000` | Check interval |
| `MONITOR_TIMEOUT_MS` | `4000` | Per-check timeout |
| `MONITOR_CONCURRENCY` | `4` | Parallel device checks |
| `MONITOR_TCP_PORTS` | `router:80,...` | Default TCP port per device type |
| `MONITOR_RUN_ONCE` | `false` | Run one cycle then exit |
| `MONITOR_DRY_RUN` | `false` | Check but do not POST to API |

## Run locally
```bash
cd monitoring
npm install
cp .env.example .env
npm start
```

One-shot dry run:
```bash
MONITOR_RUN_ONCE=true MONITOR_DRY_RUN=true npm start
```

## Docker
The root `docker-compose.yml` includes a `monitoring` service. It waits for DB/backend and runs continuously.

## Tests
```bash
npm test
```
