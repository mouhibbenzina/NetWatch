# NetWatch — DSI Security Audit (Code Review)

Scope: **DSI backend/frontend** in this repository.  
Out of scope: external networking module (ping/SNMP/port checks, network credentials, agent deployment).

## Method
Manual code review against common API security risks (OWASP API Security Top 10 mindset): authentication, authorization/BOLA, input validation, rate limiting, security headers, secrets/config, and error handling.

## Findings & Status

| Area | Finding | Status | Notes |
|---|---|---|---|
| Auth | JWT auth middleware validates bearer token and role | ✅ Implemented | `backend/src/middleware/auth.js` |
| Auth config | Missing JWT secret could cause unclear failures | ✅ Fixed | Auth middleware/login now return explicit config error when `JWT_SECRET` is missing |
| RBAC | Admin/Technician/Employee role checks on protected routes | ✅ Implemented | Devices/users admin-only; incidents/maintenance role-limited |
| BOLA / object access | Employees can only read their own incidents/comments | ✅ Implemented | Incident GET/list/comment routes enforce reporter ownership for EMPLOYEE |
| Monitoring ingest | External ingest endpoint was open | ✅ Mitigated | `POST /api/monitoring/logs` requires `x-service-token` when `MONITORING_SERVICE_TOKEN` is set |
| Input validation | Basic payload validation present | ✅ Implemented | Required fields, enum checks, password min length, duplicate handling |
| Mass assignment | Update endpoints whitelist fields | ✅ Implemented | Explicit SQL column mapping / COALESCE |
| Rate limiting | No rate limiting originally | ✅ Fixed | `express-rate-limit` applied to `/api` |
| Security headers | Missing hardening headers | ✅ Fixed | `helmet()` enabled |
| CORS | CORS was permissive | ✅ Improved | Uses `CORS_ORIGIN` (default `http://localhost:5173`) |
| Error handling | Raw errors could leak details | ✅ Improved | Centralized error handler; hides 5xx details in production |
| Secrets | Secrets in env vars | ✅ Implemented | `.env.example` provided; no secrets committed |
| Password storage | Plaintext risk | ✅ Implemented | bcrypt hashes (`bcryptjs`) |
| Logging | Limited observability | ✅ Improved | `morgan` request logging added |
| Dependency vulns | Not fully audited automatically | ⚠️ Pending | Run `npm audit` in backend/frontend during CI/release |
| Automated security tests | No automated DAST/SAST pipeline | ⚠️ Pending | Add CI security scan + API tests |
| HTTPS/TLS | Not enforced in app | ⚠️ Deployment | Enforce via reverse proxy/production platform |
| Account lockout/MFA | Not implemented | ⚠️ Future | Recommended for production |

## Recommended Next DSI Security Steps
1. Add automated API tests for RBAC/BOLA cases (401/403/404 expectations).
2. Add CI checks: `npm audit`, lint, and smoke/E2E tests.
3. Add service-to-service token rotation for monitoring ingest.
4. Add audit log table for sensitive actions (user/role/device changes).
5. Enforce HTTPS and secure cookie/session settings in production deployment.