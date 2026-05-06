-- DeepShield AI Database Initialization

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'analyst',
    is_active BOOLEAN DEFAULT TRUE,
    avatar_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_login TIMESTAMPTZ
);

-- Scan jobs table
CREATE TABLE IF NOT EXISTS scan_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    media_type VARCHAR(20) NOT NULL,
    source_url VARCHAR(2000),
    file_path VARCHAR(1000),
    platform VARCHAR(100),
    status VARCHAR(50) DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    celery_task_id VARCHAR(255),
    result VARCHAR(10),
    confidence FLOAT,
    trust_score INTEGER,
    flags JSONB DEFAULT '[]'::jsonb,
    heatmap_url VARCHAR(1000),
    explanation TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    simulation_run BOOLEAN DEFAULT FALSE,
    simulation_params JSONB,
    simulation_result JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    scan_id UUID REFERENCES scan_jobs(id) ON DELETE SET NULL,
    title VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'medium',
    is_read BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Social nodes table
CREATE TABLE IF NOT EXISTS social_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scan_id UUID REFERENCES scan_jobs(id) ON DELETE CASCADE,
    platform VARCHAR(100),
    account_id VARCHAR(255),
    account_name VARCHAR(500),
    follower_count INTEGER DEFAULT 0,
    trust_score FLOAT DEFAULT 50.0,
    is_bot BOOLEAN DEFAULT FALSE,
    propagation_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Simulation runs table
CREATE TABLE IF NOT EXISTS simulation_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scan_id UUID REFERENCES scan_jobs(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    noise_level FLOAT DEFAULT 0.3,
    compression_ratio FLOAT DEFAULT 0.7,
    bandwidth_kbps INTEGER DEFAULT 1000,
    latency_ms INTEGER DEFAULT 50,
    packet_loss_pct FLOAT DEFAULT 0.0,
    signal_degradation FLOAT DEFAULT 0.2,
    baseline_confidence FLOAT,
    simulated_confidence FLOAT,
    accuracy_drop FLOAT,
    status VARCHAR(50) DEFAULT 'pending',
    result_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_scan_jobs_user ON scan_jobs(user_id);
CREATE INDEX idx_scan_jobs_status ON scan_jobs(status);
CREATE INDEX idx_alerts_user ON alerts(user_id);
CREATE INDEX idx_alerts_is_read ON alerts(is_read);

-- Seed demo user (password: deepshield2024)
INSERT INTO users (email, username, hashed_password, role) VALUES
('analyst@deepshield.ai', 'analyst', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN1S4Pr3x2GHD3.9p1K.K', 'analyst'),
('admin@deepshield.ai', 'admin', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN1S4Pr3x2GHD3.9p1K.K', 'admin')
ON CONFLICT (email) DO NOTHING;

COMMIT;
