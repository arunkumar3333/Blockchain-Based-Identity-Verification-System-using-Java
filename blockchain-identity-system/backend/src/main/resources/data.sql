-- ──────────────────────────────────────────────────────────────────────────────
-- Seed data — runs automatically after Hibernate creates tables on startup.
-- Uses ON CONFLICT DO NOTHING so re-runs are safe (no duplicate inserts).
-- Passwords are BCrypt-encoded:
--   admin@blockchainid.com    → Admin@1234
--   authority@blockchainid.com → Admin@1234
-- ──────────────────────────────────────────────────────────────────────────────

INSERT INTO users (full_name, email, password, role, status, created_at)
VALUES (
    'System Administrator',
    'admin@blockchainid.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'ADMIN',
    'VERIFIED',
    NOW()
) ON CONFLICT (email) DO NOTHING;

INSERT INTO users (full_name, email, password, role, status, created_at)
VALUES (
    'Verification Authority',
    'authority@blockchainid.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'AUTHORITY',
    'VERIFIED',
    NOW()
) ON CONFLICT (email) DO NOTHING;
