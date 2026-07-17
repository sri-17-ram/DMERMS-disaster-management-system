-- Initialization Script
CREATE DATABASE IF NOT EXISTS dmerms;
USE dmerms;

-- Create Indexes for Performance
CREATE INDEX idx_disaster_status ON disasters(status);
CREATE INDEX idx_user_role ON users(role);
CREATE INDEX idx_resource_status ON resources(status);
CREATE INDEX idx_team_status ON rescue_teams(status);
CREATE INDEX idx_location ON disasters(latitude, longitude);

-- Default Super Admin
INSERT IGNORE INTO users (id, email, password, role, name, phone) VALUES 
('admin-id', 'admin@dmerms.gov', '$2a$10$wK1F... (BcryptHash)', 'SUPER_ADMIN', 'Central Command', '+1234567890');
