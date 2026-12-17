# NetWatch — DSI Production Hardening

This checklist covers DSI-side production readiness. Networking infrastructure hardening is handled by the external networking team.

## Configuration
- Set strong secrets: `JWT_SECRET`, `MONITORING_SERVICE_TOKEN`, database credentials.
- Set `NODE_ENV=production`.
- Set `CORS_ORIGIN` to the real frontend origin (not `*`).
- Use HTTPS behind a reverse proxy (Nginx/Caddy/Traefik).

## Application
- Keep `helmet`, rate limiting, and centralized error handling enabled.
- Rotate JWT/service tokens periodically.
- Keep dependencies updated and run `npm audit` in CI.
- Add log aggregation (request IDs, audit logs, error tracking).

## Database
- Use managed PostgreSQL or hardened server configuration.
- Enable backups and restore tests.
- Apply migrations in order (`database/schema.sql`, then `database/migrations/*.sql`).
- Restrict DB network access to backend only.

## Operations
- Health check: `GET /api/health`.
- CI: `.github/workflows/ci.yml` runs backend tests and frontend build.
- E2E smoke: `python tests/e2e/smoke_test.py` against a running stack.
- Monitor container/resource health and disk usage.

## RSI monitoring agent
- Target discovery uses `GET /api/monitoring/targets` with the service token.
- Result ingestion uses `POST /api/monitoring/logs` with the service token.
- The agent runs periodic ping/port/HTTP checks; see `monitoring/README.md`.

## Security
- Review `docs/security-audit.md`.
- Enforce least-privilege roles (Admin/Technician/Employee).
- Protect monitoring ingest with service token and network allowlists.
- Add MFA/account lockout for production deployments.