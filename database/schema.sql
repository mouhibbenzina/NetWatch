-- NetWatch DSI Database Schema (PostgreSQL)
-- Scope: DSI (Information System). Networking monitoring logic is external.
-- This schema stores users, assets/devices, monitoring logs/alerts, incidents, and maintenance.

BEGIN;

CREATE TABLE IF NOT EXISTS users (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'TECHNICIAN', 'EMPLOYEE')),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS devices (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(120) NOT NULL,
    type            VARCHAR(50) NOT NULL, -- router, switch, server, printer, pc, access_point
    ip_address      VARCHAR(45),
    mac_address     VARCHAR(32),
    location        VARCHAR(120),
    owner_name      VARCHAR(120),
    status          VARCHAR(20) NOT NULL DEFAULT 'UNKNOWN'
                    CHECK (status IN ('UP', 'DOWN', 'UNKNOWN', 'MAINTENANCE')),
    purchase_date   DATE,
    warranty_end    DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_devices_ip UNIQUE (ip_address),
    CONSTRAINT uq_devices_mac UNIQUE (mac_address)
);

-- Monitoring logs are provided by the external networking component (not DSI-owned).
CREATE TABLE IF NOT EXISTS monitoring_logs (
    id              BIGSERIAL PRIMARY KEY,
    device_id       BIGINT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    checked_at      TIMESTAMPTZ NOT NULL,
    status          VARCHAR(20) NOT NULL CHECK (status IN ('UP', 'DOWN', 'TIMEOUT', 'ERROR')),
    latency_ms      NUMERIC(10,2),
    details         TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Alerts may be created from monitoring results; creation rule can be handled by DSI service.
CREATE TABLE IF NOT EXISTS alerts (
    id              BIGSERIAL PRIMARY KEY,
    device_id       BIGINT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    type            VARCHAR(50) NOT NULL, -- DEVICE_DOWN, HIGH_LATENCY, etc.
    severity        VARCHAR(20) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    details         TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    acknowledged_at TIMESTAMPTZ,
    acknowledged_by BIGINT REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS incidents (
    id              BIGSERIAL PRIMARY KEY,
    reporter_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    assignee_id     BIGINT REFERENCES users(id) ON DELETE SET NULL,
    device_id       BIGINT REFERENCES devices(id) ON DELETE SET NULL,
    title           VARCHAR(150) NOT NULL,
    description     TEXT NOT NULL,
    priority        VARCHAR(20) NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    status          VARCHAR(20) NOT NULL DEFAULT 'OPEN'
                    CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS incident_comments (
    id              BIGSERIAL PRIMARY KEY,
    incident_id     BIGINT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    author_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    comment         TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS maintenance (
    id               BIGSERIAL PRIMARY KEY,
    device_id        BIGINT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    technician_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    maintenance_date DATE NOT NULL,
    action           VARCHAR(150) NOT NULL,
    notes            TEXT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_devices_status ON devices(status);
CREATE INDEX IF NOT EXISTS idx_devices_location ON devices(location);
CREATE INDEX IF NOT EXISTS idx_monitoring_logs_device_checked_at ON monitoring_logs(device_id, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_device_created_at ON alerts(device_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_assignee ON incidents(assignee_id);
CREATE INDEX IF NOT EXISTS idx_incidents_device ON incidents(device_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_device_date ON maintenance(device_id, maintenance_date DESC);

COMMIT;
