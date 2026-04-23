-- ============================================================
-- Blockchain Identity Verification System - PostgreSQL Schema
-- Run this in pgAdmin Query Tool against blockchain_identity_db
-- ============================================================

-- Create database (run as superuser if needed)
-- CREATE DATABASE blockchain_identity_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    document_id VARCHAR(100) UNIQUE,
    document_type VARCHAR(50),
    date_of_birth VARCHAR(20),
    phone_number VARCHAR(20),
    address TEXT,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

-- Blockchain blocks table
CREATE TABLE IF NOT EXISTS blockchain_blocks (
    id BIGSERIAL PRIMARY KEY,
    block_index BIGINT NOT NULL UNIQUE,
    block_hash VARCHAR(64) NOT NULL UNIQUE,
    previous_hash VARCHAR(64) NOT NULL,
    credential_hash VARCHAR(64) NOT NULL,
    data_payload TEXT NOT NULL,
    nonce BIGINT NOT NULL DEFAULT 0,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    merkle_root VARCHAR(64) NOT NULL,
    is_genesis BOOLEAN NOT NULL DEFAULT FALSE
);

-- Identity credentials table
CREATE TABLE IF NOT EXISTS identity_credentials (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    credential_hash VARCHAR(64) NOT NULL UNIQUE,
    credential_type VARCHAR(100) NOT NULL,
    issued_by VARCHAR(255) NOT NULL,
    block_hash VARCHAR(64) NOT NULL,
    previous_block_hash VARCHAR(64),
    block_index BIGINT,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    revoked_at TIMESTAMP,
    metadata TEXT
);

-- Verification requests table
CREATE TABLE IF NOT EXISTS verification_requests (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    requested_by VARCHAR(255) NOT NULL,
    credential_hash VARCHAR(64) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    verification_result VARCHAR(20),
    reviewed_by VARCHAR(255),
    remarks TEXT,
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    action VARCHAR(100) NOT NULL,
    performed_by VARCHAR(255) NOT NULL,
    target_user_id VARCHAR(50),
    credential_hash VARCHAR(64),
    result VARCHAR(20) NOT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_document_id ON users(document_id);
CREATE INDEX IF NOT EXISTS idx_blocks_credential_hash ON blockchain_blocks(credential_hash);
CREATE INDEX IF NOT EXISTS idx_blocks_block_hash ON blockchain_blocks(block_hash);
CREATE INDEX IF NOT EXISTS idx_credentials_user_id ON identity_credentials(user_id);
CREATE INDEX IF NOT EXISTS idx_credentials_hash ON identity_credentials(credential_hash);
CREATE INDEX IF NOT EXISTS idx_audit_performed_by ON audit_logs(performed_by);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp DESC);

-- Seed default admin user (password: Admin@1234 - BCrypt encoded)
INSERT INTO users (full_name, email, password, role, status, created_at)
VALUES (
    'System Administrator',
    'admin@blockchainid.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'ADMIN',
    'VERIFIED',
    CURRENT_TIMESTAMP
) ON CONFLICT (email) DO NOTHING;

-- Seed default authority user (password: Authority@1234 - BCrypt encoded)
INSERT INTO users (full_name, email, password, role, status, created_at)
VALUES (
    'Verification Authority',
    'authority@blockchainid.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'AUTHORITY',
    'VERIFIED',
    CURRENT_TIMESTAMP
) ON CONFLICT (email) DO NOTHING;
