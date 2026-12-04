-- NetWatch DSI seed data (development/testing)
-- Requires: schema.sql applied first.
-- Uses pgcrypto for bcrypt password hashing.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Users (default password for all: Admin123!)
INSERT INTO users (name, email, password_hash, role)
VALUES
  ('Admin User', 'admin@netwatch.local', crypt('Admin123!', gen_salt('bf')), 'ADMIN'),
  ('Tech User', 'tech@netwatch.local', crypt('Admin123!', gen_salt('bf')), 'TECHNICIAN'),
  ('Employee User', 'employee@netwatch.local', crypt('Admin123!', gen_salt('bf')), 'EMPLOYEE')
ON CONFLICT (email) DO NOTHING;

-- Sample devices/assets (DSI inventory)
INSERT INTO devices (name, type, ip_address, mac_address, location, owner_name, status)
VALUES
  ('Core Router', 'router', '192.168.1.1', 'AA:BB:CC:00:00:01', 'Server Room', 'IT', 'UNKNOWN'),
  ('Main Switch', 'switch', '192.168.1.2', 'AA:BB:CC:00:00:02', 'Server Room', 'IT', 'UNKNOWN'),
  ('File Server', 'server', '192.168.1.10', 'AA:BB:CC:00:00:10', 'Server Room', 'IT', 'UNKNOWN'),
  ('Reception Printer', 'printer', '192.168.1.50', 'AA:BB:CC:00:00:50', 'Reception', 'Admin Office', 'UNKNOWN')
ON CONFLICT DO NOTHING;

-- Sample monitoring log (normally provided by external networking component)
INSERT INTO monitoring_logs (device_id, checked_at, status, latency_ms, details)
SELECT id, NOW() - INTERVAL '5 minutes', 'UP', 12.40, 'Seed: simulated check result'
FROM devices WHERE ip_address = '192.168.1.1';

-- Sample incident
INSERT INTO incidents (reporter_id, device_id, title, description, priority, status)
SELECT u.id, d.id, 'Printer not responding', 'Reception printer shows offline in dashboard.', 'MEDIUM', 'OPEN'
FROM users u, devices d
WHERE u.email = 'employee@netwatch.local' AND d.ip_address = '192.168.1.50'
LIMIT 1;

COMMIT;
